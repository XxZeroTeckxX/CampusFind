# CampusFind

[![Demonstração](https://img.shields.io/badge/demonstra%C3%A7%C3%A3o-no%20ar-2ea44f)](https://xxzeroteckxx.github.io/CampusFind/)
[![Versão](https://img.shields.io/github/v/release/XxZeroTeckxX/CampusFind?label=vers%C3%A3o&color=blue)](https://github.com/XxZeroTeckxX/CampusFind/releases/latest)
![JavaScript puro](https://img.shields.io/badge/JavaScript-puro-F7DF1E?logo=javascript&logoColor=black)
![Sem dependências](https://img.shields.io/badge/depend%C3%AAncias-nenhuma-brightgreen)
[![Varredura de segredos](https://github.com/XxZeroTeckxX/CampusFind/actions/workflows/segredos.yml/badge.svg?branch=main)](https://github.com/XxZeroTeckxX/CampusFind/actions/workflows/segredos.yml)

Sistema web de achados e perdidos para faculdades. Reúne em um só mural os objetos perdidos e
encontrados no campus e aponta quais registros podem ser o mesmo objeto.

**[Abrir a demonstração](https://xxzeroteckxx.github.io/CampusFind/)** e usar o botão "Carregar
demonstração" para ver o mural preenchido.

![Mural do CampusFind com registros de exemplo](docs/telas/claro.png)

## O que ele faz

- **Registro rápido** de itens perdidos ou encontrados, com categoria, local, data e contato.
- **Correspondência automática:** compara categoria, palavras em comum e local de cada par e mostra as
  combinações mais prováveis, com o grau de similaridade.
- **Busca e filtros** por texto, situação e categoria, sem diferenciar acentos.
- **Acompanhamento:** itens podem ser marcados como resolvidos, e o painel mostra os totais.
- **Tema claro e escuro**, com a escolha guardada no navegador.

![Mural no tema escuro](docs/telas/escuro.png)

## Como foi construído

HTML, CSS e JavaScript puro, sem dependências e sem etapa de compilação. Os registros ficam no
`localStorage` do navegador, e todo texto digitado é tratado antes de ir para a tela, o que evita a
injeção de código.

A similaridade parte das palavras de cada registro, sem acentos e sem termos comuns. O cálculo mede a
proporção de palavras em comum entre os dois registros da mesma categoria e soma pontos quando o local
coincide.

## Executar

Abra o `index.html` no navegador ou inicie um servidor local:

```bash
python -m http.server 8000
```

Depois acesse `http://localhost:8000`.

## Licença

Projeto acadêmico de Luiz Henrique Egiert. Todos os direitos reservados: veja [LICENSE](LICENSE).
