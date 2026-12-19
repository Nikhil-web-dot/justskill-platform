import { inflateRawSync } from 'node:zlib'

function decodeXml(value) {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&#x([\da-f]+);/gi, (_, code) => String.fromCodePoint(parseInt(code, 16)))
}

export function extractDocxText(buffer) {
  const endSignature = Buffer.from([0x50, 0x4b, 0x05, 0x06])
  const endOffset = buffer.lastIndexOf(endSignature)
  if (endOffset < 0 || endOffset + 22 > buffer.length) throw new Error('This DOCX file is invalid or unsupported')

  const entryCount = buffer.readUInt16LE(endOffset + 10)
  let centralOffset = buffer.readUInt32LE(endOffset + 16)

  for (let index = 0; index < entryCount; index += 1) {
    if (centralOffset + 46 > buffer.length || buffer.readUInt32LE(centralOffset) !== 0x02014b50) {
      throw new Error('This DOCX file is invalid or unsupported')
    }

    const compression = buffer.readUInt16LE(centralOffset + 10)
    const compressedSize = buffer.readUInt32LE(centralOffset + 20)
    const fileNameLength = buffer.readUInt16LE(centralOffset + 28)
    const extraLength = buffer.readUInt16LE(centralOffset + 30)
    const commentLength = buffer.readUInt16LE(centralOffset + 32)
    const localOffset = buffer.readUInt32LE(centralOffset + 42)
    const fileNameStart = centralOffset + 46
    const fileName = buffer.toString('utf8', fileNameStart, fileNameStart + fileNameLength)

    if (fileName === 'word/document.xml') {
      if (localOffset + 30 > buffer.length || buffer.readUInt32LE(localOffset) !== 0x04034b50) {
        throw new Error('This DOCX file is invalid or unsupported')
      }
      const localNameLength = buffer.readUInt16LE(localOffset + 26)
      const localExtraLength = buffer.readUInt16LE(localOffset + 28)
      const dataStart = localOffset + 30 + localNameLength + localExtraLength
      const dataEnd = dataStart + compressedSize
      if (dataEnd > buffer.length) throw new Error('This DOCX file is invalid or unsupported')

      const compressed = buffer.subarray(dataStart, dataEnd)
      const xml = compression === 0
        ? compressed.toString('utf8')
        : compression === 8
          ? inflateRawSync(compressed, { maxOutputLength: 2 * 1024 * 1024 }).toString('utf8')
          : null
      if (xml === null) throw new Error('This DOCX compression format is not supported')

      return decodeXml(
        xml
          .replace(/<w:tab\b[^>]*\/>/g, '\t')
          .replace(/<w:br\b[^>]*\/>/g, '\n')
          .replace(/<\/w:p>/g, '\n')
          .replace(/<w:t\b[^>]*>([\s\S]*?)<\/w:t>/g, '$1')
          .replace(/<[^>]+>/g, '')
      ).trim()
    }

    centralOffset += 46 + fileNameLength + extraLength + commentLength
  }

  throw new Error('No readable resume text was found in the DOCX file')
}
