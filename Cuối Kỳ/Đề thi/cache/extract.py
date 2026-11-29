"""Refresh the page cache for the six indexed exam PDFs."""

import hashlib
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

CACHE = Path(__file__).resolve().parent
PAPERS = {
    'CK-2021-1': '[BHTCNPM] HDH 2020-2021 CK1.pdf',
    'CK-2223-1': '[BHTCNPM] HDH 2022-2023 CK1.pdf',
    'CK-2223-2': '[BHTCNPM] HDH 2022-2023 CK2.pdf',
    'CK-2324-1': '[BHTCNPM] HDH 2023-2024 CK1.pdf',
    'CK-2324-2': '[BHTCNPM] HDH 2023-2024 CK2.pdf',
    'CK-2425-1': '[BHTCNPM] HDH 2024-2025 CK1.pdf',
}


def page_image(code, page):
    return CACHE / f'{code}-page-{page}.png'


def render_pages(source, code, pages):
    if not pages:
        return
    with TemporaryDirectory(dir=CACHE, prefix='.render-') as temp_dir:
        for page in pages:
            output = Path(temp_dir) / f'page-{page}'
            subprocess.run([
                'pdftoppm', '-f', str(page), '-l', str(page), '-r', '160',
                '-png', '-singlefile', str(source), str(output),
            ], check=True)
        for page in pages:
            (Path(temp_dir) / f'page-{page}.png').replace(page_image(code, page))


def extract(source, code, digest):
    import pdfplumber

    with pdfplumber.open(source) as pdf:
        pages = [page.extract_text(layout=True) or '' for page in pdf.pages]
    sparse = [number for number, page in enumerate(pages, 1) if len(page.strip()) < 30]
    render_pages(source, code, sparse)
    lines = [
        f'# {code}', '',
        f'Nguồn: `{source.name}`. Trang đánh số theo PDF từ 1.', '',
        'Bản chữ trích bằng pdfplumber. Đối chiếu PDF gốc khi có hình, bảng, công thức hoặc ký hiệu không rõ.', '',
    ]
    for number, page in enumerate(pages, 1):
        lines.extend([f'## Trang {number}', ''])
        if number in sparse:
            lines.extend([
                'Trang có ít hoặc không có lớp chữ. Xem ảnh trang đã lưu.', '',
                f'![Trang {number}]({page_image(code, number).name})', '',
            ])
        else:
            text = '\n'.join(line.rstrip() for line in page.splitlines()).strip('\n')
            lines.extend(['```text', text, '```', ''])
    (CACHE / f'{code}.md').write_text('\n'.join(lines), encoding='utf-8')
    return {
        'source': source.name,
        'sha256': digest,
        'pages': len(pages),
        'pages_with_little_or_no_text': sparse,
        'extraction': 'pdfplumber layout=True; images and layout require original PDF',
    }


def main():
    path = CACHE / 'manifest.json'
    old = json.loads(path.read_text(encoding='utf-8')) if path.exists() else {}
    manifest = {}
    for code, name in PAPERS.items():
        source = CACHE.parent / name
        digest = hashlib.sha256(source.read_bytes()).hexdigest()
        record = old.get(code)
        page_list = CACHE / f'{code}.md'
        if record and record['sha256'] == digest and page_list.is_file():
            missing = [
                page for page in record['pages_with_little_or_no_text']
                if not page_image(code, page).is_file()
            ]
            render_pages(source, code, missing)
            manifest[code] = record
            print(f'{code}: cache kept' + (f', {len(missing)} page image(s) restored' if missing else ''))
        else:
            manifest[code] = extract(source, code, digest)
            print(f'{code}: extracted {manifest[code]["pages"]} page(s)')
    if old != manifest:
        path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')


if __name__ == '__main__':
    main()
