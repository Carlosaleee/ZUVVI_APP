package br.com.zuvvi.identidade.domain;

import jakarta.persistence.*;
import java.util.HashSet;
import java.util.Set;

@Entity
@Table(name = "papel")
public class Papel {

    public enum Escopo {
        PLATAFORMA, LOJA, REPRESENTANTE
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "loja_id")
    private Long lojaId;

    @Column(nullable = false, length = 40)
    private String codigo;

    @Column(nullable = false, length = 80)
    private String nome;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Escopo escopo = Escopo.LOJA;

    @Column(nullable = false)
    private boolean sistema;

    @ManyToMany(fetch = FetchType.LAZY)
    @JoinTable(
            name = "papel_permissao",
            joinColumns = @JoinColumn(name = "papel_id"),
            inverseJoinColumns = @JoinColumn(name = "permissao_id")
    )
    private Set<Permissao> permissoes = new HashSet<>();

    public Long getId() { return id; }
    public Long getLojaId() { return lojaId; }
    public String getCodigo() { return codigo; }
    public String getNome() { return nome; }
    public Escopo getEscopo() { return escopo; }
    public boolean isSistema() { return sistema; }
    public Set<Permissao> getPermissoes() { return permissoes; }
}
