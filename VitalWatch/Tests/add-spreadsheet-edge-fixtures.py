"""Construct equivalent compressed/WPS/encoded fixtures and deliberately invalid ZIPs."""
import io
import json
import posixpath
import struct
import sys
import zipfile
from pathlib import Path
from xml.etree import ElementTree as ET

output = Path(sys.argv[1])
expected = json.loads((output / 'expected.json').read_text())
with zipfile.ZipFile(output / 'exameow-436.xlsx') as archive:
    files = {name: archive.read(name) for name in archive.namelist()}

def write_zip(name, contents, compression=zipfile.ZIP_DEFLATED):
    with zipfile.ZipFile(output / name, 'w', compression=compression) as archive:
        for path, data in contents.items():
            archive.writestr(path, data)

write_zip('exameow-436-deflated.xlsx', files)
expected['exameow-436-deflated.xlsx'] = expected['exameow-436.xlsx']

# Change only drawing storage: the same images and anchors become WPS DISPIMG cells.
drawing_path = next(path for path in files if path.startswith('xl/drawings/') and path.endswith('.xml'))
drawing = ET.fromstring(files[drawing_path])
rels_path = posixpath.join(posixpath.dirname(drawing_path), '_rels', posixpath.basename(drawing_path) + '.rels')
rels = {r.attrib['Id']: r.attrib['Target'] for r in ET.fromstring(files[rels_path])}
sheet_path = 'xl/worksheets/sheet1.xml'
sheet = ET.fromstring(files[sheet_path])
S = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main'
D = 'http://schemas.openxmlformats.org/drawingml/2006/spreadsheetDrawing'
A = 'http://schemas.openxmlformats.org/drawingml/2006/main'
R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'
cell_images, cell_rels = [], []
for index, anchor in enumerate(drawing):
    row = int(anchor.find(f'{{{D}}}from/{{{D}}}row').text)
    col = int(anchor.find(f'{{{D}}}from/{{{D}}}col').text)
    rid = anchor.find(f'.//{{{A}}}blip').attrib[f'{{{R}}}embed']
    target = posixpath.normpath(posixpath.join(posixpath.dirname(drawing_path), rels[rid]))
    name, reference = f'VITAL_{index}', f'{chr(65 + col)}{row + 1}'
    cell = next((c for c in sheet.iter(f'{{{S}}}c') if c.attrib.get('r') == reference), None)
    if cell is None:
        row_node = next(r for r in sheet.iter(f'{{{S}}}row') if int(r.attrib['r']) == row + 1)
        cell = ET.SubElement(row_node, f'{{{S}}}c', {'r': reference})
    cell.attrib['t'] = 'str'
    for child in list(cell):
        cell.remove(child)
    ET.SubElement(cell, f'{{{S}}}f').text = f'DISPIMG("{name}",1)'
    ET.SubElement(cell, f'{{{S}}}v').text = ''
    cell_images.append(f'<etc:cellImage><xdr:pic><xdr:nvPicPr><xdr:cNvPr name="{name}"/></xdr:nvPicPr><xdr:blipFill><a:blip link:embed="r{index}"/></xdr:blipFill></xdr:pic></etc:cellImage>')
    cell_rels.append(f'<Relationship Id="r{index}" Target="{posixpath.relpath(target, "xl")}" Type="{R}/image"/>')
for node in list(sheet):
    if node.tag.endswith('}drawing'):
        sheet.remove(node)
wps = {name: value for name, value in files.items() if name not in (drawing_path, rels_path)}
wps[sheet_path] = ET.tostring(sheet, encoding='utf-8', xml_declaration=True)
wps['xl/worksheets/_rels/sheet1.xml.rels'] = b'<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>'
wps['xl/cellimages.xml'] = (f'<etc:cellImages xmlns:etc="http://www.wps.cn/officeDocument/2017/etCustomData" xmlns:xdr="{D}" xmlns:a="{A}" xmlns:link="{R}">' + ''.join(cell_images) + '</etc:cellImages>').encode()
wps['xl/_rels/cellimages.xml.rels'] = ('<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' + ''.join(cell_rels) + '</Relationships>').encode()
write_zip('exameow-436-wps.xlsx', wps)
expected['exameow-436-wps.xlsx'] = expected['exameow-436.xlsx']

text = (output / 'exameow-436.csv').read_text(encoding='utf-8-sig')
for name, encoding in [('exameow-436-gb18030.csv', 'gb18030'), ('exameow-436-utf16.csv', 'utf-16')]:
    (output / name).write_bytes(text.encode(encoding))
    expected[name] = expected['exameow-436.csv']

write_zip('traversal.xlsx', {'../escape.xml': b'safe'})
write_zip('bad-crc.xlsx', {'ok.xml': b'good'}, zipfile.ZIP_STORED)
data = bytearray((output / 'bad-crc.xlsx').read_bytes())
body = 30 + struct.unpack_from('<H', data, 26)[0] + struct.unpack_from('<H', data, 28)[0]
data[body] ^= 1
(output / 'bad-crc.xlsx').write_bytes(data)
write_zip('bomb.xlsx', {'xl/workbook.xml': b'A' * 1024 * 1024})
data = bytearray((output / 'bomb.xlsx').read_bytes()); central = data.index(b'PK\x01\x02')
struct.pack_into('<I', data, 22, 1); struct.pack_into('<I', data, central + 24, 1)
(output / 'bomb.xlsx').write_bytes(data)
write_zip('encrypted.xlsx', {'ok.xml': b'good'}, zipfile.ZIP_STORED)
data = bytearray((output / 'encrypted.xlsx').read_bytes()); central = data.index(b'PK\x01\x02')
struct.pack_into('<H', data, 6, 1); struct.pack_into('<H', data, central + 8, 1)
(output / 'encrypted.xlsx').write_bytes(data)
write_zip('mismatch.xlsx', {'ok.xml': b'good'}, zipfile.ZIP_STORED)
data = bytearray((output / 'mismatch.xlsx').read_bytes()); struct.pack_into('<H', data, 8, 8)
(output / 'mismatch.xlsx').write_bytes(data)
(output / 'expected.json').write_text(json.dumps(expected, ensure_ascii=False))
print('Added compressed XLSX, WPS in-cell images, GB18030/UTF16 CSV and five invalid archive fixtures.')
