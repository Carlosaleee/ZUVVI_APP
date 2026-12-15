package br.com.zuvvi.identidade.service;

import br.com.zuvvi.identidade.api.AuthDtos.*;
import br.com.zuvvi.identidade.domain.*;
import br.com.zuvvi.identidade.repository.*;
import br.com.zuvvi.shared.security.JwtService;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.LockedException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Locale;

@Service
public class AuthService {

    private static final int MAX_FAILED_ATTEMPTS = 5;
    private static final long LOCK_MINUTES = 15;
    private static final String DEFAULT_TERMS_VERSION = "v1.0";

    private final LojaRepository lojaRepository;
    private final LojaJdbcWriter lojaJdbcWriter;
    private final UsuarioRepository usuarioRepository;
    private final PapelRepository papelRepository;
    private final UsuarioPapelRepository usuarioPapelRepository;
    private final SessaoRepository sessaoRepository;
    private final ConsentimentoRepository consentimentoRepository;
    private final RegistroAcessoRepository registroAcessoRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final long refreshExpirationDays;

    public AuthService(
            LojaRepository lojaRepository,
            LojaJdbcWriter lojaJdbcWriter,
            UsuarioRepository usuarioRepository,
            PapelRepository papelRepository,
            UsuarioPapelRepository usuarioPapelRepository,
            SessaoRepository sessaoRepository,
            ConsentimentoRepository consentimentoRepository,
            RegistroAcessoRepository registroAcessoRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService,
            @Value("${zuvvi.security.jwt-refresh-expiration-days:30}") long refreshExpirationDays
    ) {
        this.lojaRepository = lojaRepository;
        this.lojaJdbcWriter = lojaJdbcWriter;
        this.usuarioRepository = usuarioRepository;
        this.papelRepository = papelRepository;
        this.usuarioPapelRepository = usuarioPapelRepository;
        this.sessaoRepository = sessaoRepository;
        this.consentimentoRepository = consentimentoRepository;
        this.registroAcessoRepository = registroAcessoRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
        this.refreshExpirationDays = refreshExpirationDays;
    }

    @Transactional
    public AuthResponse cadastrarLoja(CadastroLojaRequest req, String ip, String userAgent) {
        if (lojaRepository.existsByCnpj(req.cnpj())) {
            throw new IllegalStateException("CNPJ já cadastrado");
        }
        if (usuarioRepository.existsByEmailIgnoreCase(req.emailResponsavel())) {
            throw new IllegalStateException("E-mail do responsável já cadastrado");
        }

        String slug = generateUniqueSlug(req.nomeFantasia());
        Long lojaId = lojaJdbcWriter.insertLoja(
                req.razaoSocial(),
                req.nomeFantasia(),
                req.cnpj(),
                slug,
                req.emailLoja().toLowerCase(Locale.ROOT),
                req.cidade(),
                req.uf().toUpperCase(Locale.ROOT),
                req.latitude(),
                req.longitude()
        );

        Usuario dono = new Usuario();
        dono.setLojaId(lojaId);
        dono.setTipo(Usuario.Tipo.LOJA);
        dono.setNome(req.nomeResponsavel());
        dono.setEmail(req.emailResponsavel().toLowerCase(Locale.ROOT));
        dono.setSenhaHash(passwordEncoder.encode(req.senha()));
        dono.setStatus(Usuario.Status.ATIVO);
        dono = usuarioRepository.save(dono);

        Papel papelDono = papelRepository.findFirstByLojaIdIsNullAndCodigo("LOJA_DONO")
                .orElseThrow(() -> new IllegalStateException("Papel padrão LOJA_DONO não encontrado"));

        UsuarioPapel vinculo = new UsuarioPapel();
        vinculo.setUsuarioId(dono.getId());
        vinculo.setPapel(papelDono);
        vinculo.setLojaId(lojaId);
        vinculo.setConcedidoPorUsuarioId(dono.getId());
        usuarioPapelRepository.save(vinculo);

        registrarConsentimentoTermos(dono.getId(), lojaId, ip, userAgent);
        registrarAcesso(dono.getId(), lojaId, ip, "CADASTRO_LOJA", userAgent);

        return issueSessionTokens(dono, ip, userAgent);
    }

    @Transactional
    public AuthResponse cadastrarParticular(CadastroParticularRequest req, String ip, String userAgent) {
        if (usuarioRepository.existsByEmailIgnoreCase(req.email())) {
            throw new IllegalStateException("E-mail já cadastrado");
        }

        Usuario usuario = new Usuario();
        usuario.setTipo(Usuario.Tipo.PARTICULAR);
        usuario.setNome(req.nome());
        usuario.setEmail(req.email().toLowerCase(Locale.ROOT));
        usuario.setSenhaHash(passwordEncoder.encode(req.senha()));
        usuario.setStatus(Usuario.Status.ATIVO);
        usuario = usuarioRepository.save(usuario);

        registrarConsentimentoTermos(usuario.getId(), null, ip, userAgent);
        registrarAcesso(usuario.getId(), null, ip, "CADASTRO_PARTICULAR", userAgent);

        return issueSessionTokens(usuario, ip, userAgent);
    }

    @Transactional(noRollbackFor = {BadCredentialsException.class, LockedException.class})
    public AuthResponse login(LoginRequest req, String ip, String userAgent) {
        Usuario usuario = usuarioRepository.findByEmailIgnoreCase(req.email())
                .orElseThrow(() -> new BadCredentialsException("Credenciais inválidas"));

        Instant now = Instant.now();
        if (usuario.getStatus() == Usuario.Status.BLOQUEADO
                || (usuario.getBloqueadoAte() != null && usuario.getBloqueadoAte().isAfter(now))) {
            throw new LockedException("Conta temporariamente bloqueada por excesso de tentativas");
        }

        if (!passwordEncoder.matches(req.senha(), usuario.getSenhaHash())) {
            int falhas = usuario.getTentativasFalhas() + 1;
            usuario.setTentativasFalhas(falhas);
            if (falhas >= MAX_FAILED_ATTEMPTS) {
                usuario.setBloqueadoAte(now.plus(LOCK_MINUTES, ChronoUnit.MINUTES));
            }
            usuarioRepository.save(usuario);
            throw new BadCredentialsException("Credenciais inválidas");
        }

        if (usuario.getStatus() != Usuario.Status.ATIVO) {
            throw new BadCredentialsException("Usuário inativo");
        }

        usuario.setTentativasFalhas(0);
        usuario.setBloqueadoAte(null);
        usuario.setUltimoLoginEm(now);
        usuarioRepository.save(usuario);

        registrarAcesso(usuario.getId(), usuario.getLojaId(), ip, "LOGIN", userAgent);
        return issueSessionTokens(usuario, ip, userAgent);
    }

    @Transactional
    public AuthResponse refresh(RefreshRequest req, String ip, String userAgent) {
        String hash = jwtService.sha256Hex(req.refreshToken());
        Sessao sessao = sessaoRepository.findByRefreshTokenHash(hash)
                .orElseThrow(() -> new BadCredentialsException("Refresh token inválido"));

        Instant now = Instant.now();
        if (!sessao.isAtiva(now)) {
            throw new BadCredentialsException("Sessão expirada ou revogada");
        }

        sessao.setRevogadaEm(now);
        sessaoRepository.save(sessao);

        Usuario usuario = usuarioRepository.findById(sessao.getUsuarioId())
                .orElseThrow(() -> new BadCredentialsException("Usuário não encontrado"));

        return issueSessionTokens(usuario, ip, userAgent);
    }

    @Transactional
    public void logout(RefreshRequest req, String ip, String userAgent) {
        String hash = jwtService.sha256Hex(req.refreshToken());
        sessaoRepository.findByRefreshTokenHash(hash).ifPresent(sessao -> {
            sessao.setRevogadaEm(Instant.now());
            sessaoRepository.save(sessao);
            registrarAcesso(sessao.getUsuarioId(), null, ip, "LOGOUT", userAgent);
        });
    }

    private AuthResponse issueSessionTokens(Usuario usuario, String ip, String userAgent) {
        List<UsuarioPapel> papeis = usuarioPapelRepository.findAllWithPapelAndPermissoesByUsuarioId(usuario.getId());
        List<String> roles = papeis.stream().map(up -> up.getPapel().getCodigo()).distinct().toList();
        List<String> permissions = papeis.stream()
                .flatMap(up -> up.getPapel().getPermissoes().stream())
                .map(Permissao::getCodigo)
                .distinct()
                .toList();

        Long lojaId = usuario.getLojaId();
        String accessToken = jwtService.generateAccessToken(
                usuario.getId(),
                usuario.getEmail(),
                usuario.getTipo().name(),
                lojaId,
                roles,
                permissions
        );

        String refreshToken = jwtService.generateRefreshToken();
        Sessao novaSessao = new Sessao();
        novaSessao.setUsuarioId(usuario.getId());
        novaSessao.setRefreshTokenHash(jwtService.sha256Hex(refreshToken));
        novaSessao.setIp(ip);
        novaSessao.setUserAgent(truncate(userAgent, 255));
        novaSessao.setExpiraEm(Instant.now().plus(refreshExpirationDays, ChronoUnit.DAYS));
        sessaoRepository.save(novaSessao);

        return new AuthResponse(
                accessToken,
                refreshToken,
                jwtService.getAccessExpirationSeconds(),
                new UsuarioResumo(usuario.getId(), usuario.getNome(), usuario.getEmail(), usuario.getTipo().name(), lojaId, roles, permissions)
        );
    }

    private void registrarConsentimentoTermos(Long usuarioId, Long lojaId, String ip, String userAgent) {
        Consentimento c = new Consentimento();
        c.setUsuarioId(usuarioId);
        c.setLojaId(lojaId);
        c.setFinalidade(Consentimento.Finalidade.TERMOS_USO);
        c.setVersaoTermo(DEFAULT_TERMS_VERSION);
        c.setConcedido(true);
        c.setIp(ip);
        c.setUserAgent(truncate(userAgent, 255));
        consentimentoRepository.save(c);
    }

    private void registrarAcesso(Long usuarioId, Long lojaId, String ip, String acao, String userAgent) {
        RegistroAcesso ra = new RegistroAcesso();
        ra.setUsuarioId(usuarioId);
        ra.setLojaId(lojaId);
        ra.setIp(ip != null && !ip.isBlank() ? ip : "0.0.0.0");
        ra.setAcao(acao);
        ra.setUserAgent(truncate(userAgent, 255));
        registroAcessoRepository.save(ra);
    }

    private String generateUniqueSlug(String nomeFantasia) {
        String base = Normalizer.normalize(nomeFantasia, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-|-$", "");
        if (base.isBlank()) {
            base = "loja";
        }
        String candidate = base;
        int suffix = 2;
        while (lojaRepository.existsBySlug(candidate)) {
            candidate = base + "-" + suffix++;
        }
        return candidate;
    }

    private static String truncate(String val, int max) {
        if (val == null || val.length() <= max) {
            return val;
        }
        return val.substring(0, max);
    }
}
