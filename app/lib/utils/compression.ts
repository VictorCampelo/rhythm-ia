export async function compressData(data: any): Promise<string> {
  const jsonString = JSON.stringify(data);
  const encoder = new TextEncoder();
  const uint8Array = encoder.encode(jsonString);

  const compressionStream = new CompressionStream('gzip');
  const writer = compressionStream.writable.getWriter();
  writer.write(uint8Array);
  writer.close();

  const compressedArrayBuffer = await new Response(
    compressionStream.readable
  ).arrayBuffer();
  const compressedArray = new Uint8Array(compressedArrayBuffer);

  let binary = '';
  for (let i = 0; i < compressedArray.length; i++) {
    binary += String.fromCharCode(compressedArray[i]);
  }

  return btoa(binary);
}

export async function decompressData(compressedBase64: string): Promise<any> {
  const binary = atob(compressedBase64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }

  const decompressionStream = new DecompressionStream('gzip');
  const writer = decompressionStream.writable.getWriter();
  writer.write(bytes);
  writer.close();

  const decompressedArrayBuffer = await new Response(
    decompressionStream.readable
  ).arrayBuffer();
  const decoder = new TextDecoder();
  const jsonString = decoder.decode(decompressedArrayBuffer);

  return JSON.parse(jsonString);
}
