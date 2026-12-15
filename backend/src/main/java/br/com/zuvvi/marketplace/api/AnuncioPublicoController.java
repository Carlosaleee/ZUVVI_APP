package br.com.zuvvi.marketplace.api;

import br.com.zuvvi.marketplace.service.AnuncioService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/public/anuncios")
public class AnuncioPublicoController {

    private final AnuncioService anuncioService;

    public AnuncioPublicoController(AnuncioService anuncioService) {
        this.anuncioService = anuncioService;
    }

    @GetMapping
    public List<AnuncioService.AnuncioPublicoDto> listar() {
        return anuncioService.listarPublicos();
    }

    @GetMapping("/{slug}")
    public AnuncioService.AnuncioPublicoDto buscarPorSlug(@PathVariable String slug) {
        return anuncioService.buscarPublicoPorSlug(slug);
    }
}
