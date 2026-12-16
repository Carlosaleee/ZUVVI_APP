package br.com.zuvvi.marketplace.service;

import br.com.zuvvi.billing.service.EntitlementService;
import br.com.zuvvi.estoque.domain.Veiculo;
import br.com.zuvvi.estoque.service.VeiculoService;
import br.com.zuvvi.identidade.domain.Loja;
import br.com.zuvvi.identidade.repository.LojaRepository;
import br.com.zuvvi.marketplace.domain.Anuncio;
import br.com.zuvvi.marketplace.repository.AnuncioJdbcWriter;
import br.com.zuvvi.marketplace.repository.AnuncioRepository;
import br.com.zuvvi.shared.tenancy.TenantContext;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.text.Normalizer;
import java.util.List;
import java.util.Locale;

@Service
public class AnuncioService {

    private final AnuncioRepository anuncioRepository;
    private final AnuncioJdbcWriter anuncioJdbcWriter;
    private final VeiculoService veiculoService;
    private final EntitlementService entitlementService;
    private final LojaRepository lojaRepository;

    public AnuncioService(
            AnuncioRepository anuncioRepository,
            AnuncioJdbcWriter anuncioJdbcWriter,
            VeiculoService veiculoService,
            EntitlementService entitlementService,
            LojaRepository lojaRepository
    ) {
        this.anuncioRepository = anuncioRepository;
        this.anuncioJdbcWriter = anuncioJdbcWriter;
        this.veiculoService = veiculoService;
        this.entitlementService = entitlementService;
        this.lojaRepository = lojaRepository;
    }

    @Transactional
    public Anuncio publicarAnuncioLoja(Long veiculoId, BigDecimal precoOverride, Long usuarioId) {
        Long lojaId = TenantContext.requireLojaId();

        // Pessimistic lock prevents concurrent publications from exceeding 20/40 limit
        entitlementService.lockLojaForPublish(lojaId);

        int limite = entitlementService.getLimiteAnunciosAtivos(lojaId);
        long ativos = anuncioRepository.countActiveByLojaId(lojaId);
        if (ativos >= limite) {
            throw new IllegalStateException(
                    "Limite de anúncios ativos atingido para o plano atual (" + ativos + "/" + limite + ")"
            );
        }

        Veiculo veiculo = veiculoService.buscarDoTenant(veiculoId);
        Loja loja = lojaRepository.findById(lojaId)
                .orElseThrow(() -> new IllegalArgumentException("Loja não encontrada: " + lojaId));

        String titulo = String.format("%s %s %s %d",
                veiculo.getMarca(),
                veiculo.getModelo(),
                veiculo.getVersao() != null ? veiculo.getVersao() : "",
                veiculo.getAnoModelo()
        ).replaceAll("\\s+", " ").trim();

        String slug = generateUniqueSlug(titulo + "-" + loja.getCidade());
        BigDecimal precoFinal = precoOverride != null ? precoOverride : veiculo.getPrecoVenda();

        Long anuncioId = anuncioJdbcWriter.insertAnuncioLoja(
                lojaId,
                veiculo.getId(),
                usuarioId,
                slug,
                titulo,
                veiculo.getObservacoes(),
                veiculo.getMarca(),
                veiculo.getModelo(),
                veiculo.getVersao(),
                veiculo.getAnoFabricacao(),
                veiculo.getAnoModelo(),
                veiculo.getKm(),
                veiculo.getCambio().name(),
                veiculo.getCombustivel().name(),
                veiculo.getCarroceria(),
                veiculo.getCor(),
                precoFinal,
                veiculo.getValorFipe(),
                loja.getCidade(),
                loja.getUf(),
                loja.getLatitude(),
                loja.getLongitude()
        );

        return anuncioRepository.findById(anuncioId)
                .orElseThrow(() -> new IllegalStateException("Anúncio recém-criado não encontrado"));
    }

    @Transactional
    public Anuncio publicarAnuncioParticular(PublicarParticularRequest req, Long usuarioId) {
        String titulo = String.format("%s %s %s %d",
                req.marca(),
                req.modelo(),
                req.versao() != null ? req.versao() : "",
                req.anoModelo()
        ).replaceAll("\\s+", " ").trim();

        String slug = generateUniqueSlug(titulo + "-" + req.cidade());
        Long anuncioId = anuncioJdbcWriter.insertAnuncioParticular(
                usuarioId,
                slug,
                titulo,
                req.descricao(),
                req.marca(),
                req.modelo(),
                req.versao(),
                req.anoFabricacao(),
                req.anoModelo(),
                req.km(),
                req.cambio(),
                req.combustivel(),
                req.preco(),
                req.cidade(),
                req.uf().toUpperCase(Locale.ROOT)
        );

        return anuncioRepository.findById(anuncioId)
                .orElseThrow(() -> new IllegalStateException("Anúncio particular não encontrado"));
    }

    @Transactional(readOnly = true)
    public List<Anuncio> listarDoAnunciante(Long usuarioId) {
        return anuncioRepository.findAllByAnuncianteUsuarioIdOrderByCriadoEmDesc(usuarioId);
    }

    public record PublicarParticularRequest(
            String marca,
            String modelo,
            String versao,
            int anoFabricacao,
            int anoModelo,
            int km,
            String cambio,
            String combustivel,
            BigDecimal preco,
            String cidade,
            String uf,
            String descricao
    ) {
    }

    @Transactional(readOnly = true)
    public UsoAnunciosResumo consultarUsoDoTenant() {
        Long lojaId = TenantContext.requireLojaId();
        int limite = entitlementService.getLimiteAnunciosAtivos(lojaId);
        long ativos = anuncioRepository.countActiveByLojaId(lojaId);
        long disponiveis = Math.max(0, limite - ativos);
        return new UsoAnunciosResumo(ativos, limite, disponiveis);
    }

    @Transactional(readOnly = true)
    public List<Anuncio> listarDoTenant() {
        return anuncioRepository.findAllByLojaIdOrderByCriadoEmDesc(TenantContext.requireLojaId());
    }

    @Transactional(readOnly = true)
    public List<AnuncioPublicoDto> listarPublicos() {
        List<Anuncio> anuncios = anuncioRepository.findTop30ByStatusOrderByPublicadoEmDesc(Anuncio.Status.ATIVO);
        List<Long> veiculoIds = anuncios.stream()
                .map(Anuncio::getVeiculoId)
                .filter(java.util.Objects::nonNull)
                .distinct()
                .toList();
        var fotosPorVeiculo = anuncioJdbcWriter.findFotosByVeiculoIds(veiculoIds);
        return anuncios.stream()
                .map(a -> AnuncioPublicoDto.from(
                        a,
                        a.getVeiculoId() != null ? fotosPorVeiculo.getOrDefault(a.getVeiculoId(), List.of()) : List.of()
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<LojaPublicaDto> listarLojasPublicas() {
        return lojaRepository.findAll().stream()
                .map(l -> new LojaPublicaDto(
                        l.getId(),
                        l.getNomeFantasia(),
                        l.getSlug(),
                        l.getCidade(),
                        l.getUf(),
                        l.isCnpjVerificado(),
                        anuncioRepository.countActiveByLojaId(l.getId())
                ))
                .toList();
    }

    public record LojaPublicaDto(
            Long id,
            String nomeFantasia,
            String slug,
            String cidade,
            String uf,
            boolean cnpjVerificado,
            long anunciosAtivos
    ) {
    }

    @Transactional(readOnly = true)
    public AnuncioPublicoDto buscarPublicoPorSlug(String slug) {
        Anuncio anuncio = anuncioRepository.findBySlugAndStatus(slug, Anuncio.Status.ATIVO)
                .orElseThrow(() -> new IllegalArgumentException("Anúncio não encontrado: " + slug));
        List<String> fotos = anuncio.getVeiculoId() != null
                ? anuncioJdbcWriter.findFotosByVeiculoIds(List.of(anuncio.getVeiculoId()))
                        .getOrDefault(anuncio.getVeiculoId(), List.of())
                : List.of();
        return AnuncioPublicoDto.from(anuncio, fotos);
    }

    private String generateUniqueSlug(String raw) {
        String base = Normalizer.normalize(raw, Normalizer.Form.NFD)
                .replaceAll("\\p{M}", "")
                .toLowerCase(Locale.ROOT)
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("^-|-$", "");
        if (base.isBlank()) {
            base = "veiculo";
        }
        String candidate = base;
        int suffix = 2;
        while (anuncioRepository.existsBySlug(candidate)) {
            candidate = base + "-" + suffix++;
        }
        return candidate;
    }

    public record UsoAnunciosResumo(long ativos, int limite, long disponiveis) {
    }

    /**
     * Public DTO strictly omits any real phone number or advertiser user ID (masked-phone rule).
     */
    public record AnuncioPublicoDto(
            Long id,
            String slug,
            String titulo,
            String marca,
            String modelo,
            String versao,
            Short anoModelo,
            Integer km,
            String cambio,
            String combustivel,
            BigDecimal preco,
            BigDecimal valorFipe,
            String cidade,
            String uf,
            String origem,
            String capaUrl,
            List<String> fotos
    ) {
        static AnuncioPublicoDto from(Anuncio a, List<String> fotosDb) {
            List<String> fotos = (fotosDb != null && !fotosDb.isEmpty())
                    ? fotosDb
                    : List.of(defaultFoto(a));
            return new AnuncioPublicoDto(
                    a.getId(),
                    a.getSlug(),
                    a.getTitulo(),
                    a.getMarca(),
                    a.getModelo(),
                    a.getVersao(),
                    a.getAnoModelo(),
                    a.getKm(),
                    a.getCambio(),
                    a.getCombustivel(),
                    a.getPreco(),
                    a.getValorFipe(),
                    a.getCidade(),
                    a.getUf(),
                    a.getOrigem().name(),
                    fotos.get(0),
                    fotos
            );
        }

        private static String defaultFoto(Anuncio a) {
            String t = (a.getTitulo() + " " + a.getModelo() + " " + a.getCombustivel()).toLowerCase(Locale.ROOT);
            if (t.contains("tracker")) return "/vehicles/chevrolet-tracker-premier.jpg";
            if (t.contains("ranger")) return "/vehicles/ford-ranger-xlt.jpg";
            if (t.contains("hr-v") || t.contains("hrv")) return "/vehicles/honda-hrv-2021.jpg";
            if (t.contains("hb20")) return "/vehicles/hyundai-hb20-comfort-plus.jpg";
            if (t.contains("kicks")) return "/vehicles/nissan-kicks-exclusive.jpg";
            if (t.contains("gol")) return "/vehicles/volkswagen-gol-1-6-msi-2019.jpg";
            if (t.contains("dolphin")) return "/vehicles/byd-dolphin-gs-180ev-2024.jpg";
            if (t.contains("onix")) return "/vehicles/chevrolet-onix-ltz-2019.jpg";
            if (t.contains("toro")) return "/vehicles/fiat-toro-volcano-2021.jpg";
            if (t.contains("civic")) return "/vehicles/honda-civic-touring-2020.jpg";
            if (t.contains("compass")) return "/vehicles/jeep-compass-longitude-2022.jpg";
            if (t.contains("corolla") && t.contains("flex")) return "/vehicles/toyota-corolla-xei-flex-2021.jpg";
            if (t.contains("corolla")) return "/vehicles/toyota-corolla-xei-2021.jpg";
            if (t.contains("polo") && t.contains("2023")) return "/vehicles/volkswagen-polo-highline-2023.jpg";
            if (t.contains("polo") && a.getId() != null && a.getId() % 2 == 0) return "/vehicles/volkswagen-polo-highline-2022-02.jpg";
            if (t.contains("polo")) return "/vehicles/volkswagen-polo-highline-2022.jpg";
            if (t.contains("eletrico")) return "/vehicles/eletrico.svg";
            if (t.contains("hilux")) return "/vehicles/picape.svg";
            return "/vehicles/seda.svg";
        }
    }
}
