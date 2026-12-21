"""Atualiza o <lastmod> do sitemap.xml e gera o llms.txt.

Uso (na raiz do site):  python -I -X utf8 scripts/gerar-sitemap-llms.py .

- lastmod: data do último commit que mudou o HTML de cada página
  (rode depois do commit para a data sair certa). Mudanças só de versão
  de CSS/JS (?v=) não contam: o script ignora commits cujo diff da página
  só troca o ?v=.
- llms.txt: resumo do escritório e lista das páginas do sitemap com o
  <title> e a meta description de cada uma, para assistentes de IA.
  Só usa dados que já estão publicados no site.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
BASE = "https://advocacialassen.com"


def arquivo(loc: str) -> Path:
    caminho = loc.replace(BASE, "").strip("/")
    return ROOT / ("index.html" if not caminho else caminho + ".html")


def data_conteudo(p: Path) -> str | None:
    """Data do último commit que mudou algo além do ?v= de CSS/JS."""
    rel = p.relative_to(ROOT).as_posix()
    log = subprocess.run(
        ["git", "-C", str(ROOT), "log", "--format=%H %cs", "--", rel],
        capture_output=True, text=True, encoding="utf-8",
    ).stdout.split("\n")
    so_versao = re.compile(r"\?v=[\w.-]+")
    for linha in filter(None, log):
        sha, data = linha.split()
        diff = subprocess.run(
            ["git", "-C", str(ROOT), "show", "--format=", "-U0", sha, "--", rel],
            capture_output=True, text=True, encoding="utf-8",
        ).stdout
        linhas = [l for l in diff.split("\n") if not l.startswith(("+++", "---"))]
        antes = sorted(so_versao.sub("", l[1:]) for l in linhas if l[:1] == "-")
        depois = sorted(so_versao.sub("", l[1:]) for l in linhas if l[:1] == "+")
        if (antes or depois) and antes == depois:
            continue  # só troca de versão do CSS/JS
        return data
    return None


def meta(html: str, nome: str) -> str:
    m = re.search(rf'<meta name="{nome}" content="([^"]*)"', html)
    return m.group(1) if m else ""


def main() -> None:
    sm_path = ROOT / "sitemap.xml"
    bruto = sm_path.read_bytes().decode("utf-8")
    nl = "\r\n" if "\r\n" in bruto else "\n"
    locs = re.findall(r"<loc>([^<]+)</loc>", bruto)

    def troca(m: re.Match) -> str:
        data = data_conteudo(arquivo(m.group(1)))
        bloco = m.group(0)
        return re.sub(r"<lastmod>[^<]*</lastmod>", f"<lastmod>{data}</lastmod>", bloco) if data else bloco

    novo = re.sub(r"<loc>([^<]+)</loc>\s*<lastmod>[^<]*</lastmod>", troca, bruto)
    sm_path.write_bytes(novo.encode("utf-8"))

    # llms.txt
    home = (ROOT / "index.html").read_text(encoding="utf-8")
    org = {}
    for bloco in re.findall(r'<script type="application/ld\+json">(.*?)</script>', home, re.S):
        for item in json.loads(bloco).get("@graph", []):
            if "LegalService" in (item.get("@type") or []):
                org = item
    end = org.get("address", {})
    grupos = {"Áreas de atuação": [], "Temas": [], "Notas jurídicas": [], "Outras páginas": []}
    for loc in locs:
        html = arquivo(loc).read_text(encoding="utf-8")
        titulo = re.search(r"<title>([^<]*)</title>", html).group(1).split(" | ")[0].strip()
        desc = meta(html, "description")
        caminho = loc.replace(BASE, "")
        if caminho.startswith("/advogado-") and "curitiba" not in caminho:
            g = "Áreas de atuação"
        elif caminho.startswith("/nota-"):
            g = "Notas jurídicas"
        elif caminho.endswith("-araucaria"):
            g = "Temas"
        else:
            g = "Outras páginas"
        grupos[g].append(f"- [{titulo}]({loc}): {desc}")

    linhas = [
        f"# {org.get('name', 'Advocacia Lassen')}",
        "",
        f"> Escritório de advocacia em {end.get('addressLocality', 'Araucária')}/{end.get('addressRegion', 'PR')}, "
        f"desde {org.get('foundingDate', '')}. Áreas: Criminal, Família e Sucessões, "
        "Trabalhista, Cível e Empresarial.",
        "",
        f"- Endereço: {end.get('streetAddress', '')}, {end.get('addressLocality', '')}/{end.get('addressRegion', '')}",
        f"- Telefone e WhatsApp: (41) 9582-6841",
        f"- E-mail: {org.get('email', '')}",
        "- Atendimento: segunda a sexta, das 9h às 17h",
        "",
        "O conteúdo do site tem caráter informativo e não substitui a análise individual do caso.",
    ]
    for g, itens in grupos.items():
        if itens:
            linhas += ["", f"## {g}", "", *itens]
    (ROOT / "llms.txt").write_bytes(("\n".join(linhas) + "\n").encode("utf-8"))
    print(f"sitemap: {len(locs)} páginas · llms.txt gerado")


if __name__ == "__main__":
    main()
