import _ from "lodash"

// takes a Javascript object (with keys, values)
// and splits values bigger than <chunk_size> to chunks
// values are JSON stringified
function chunk(object, chunkSize) {
  return _.transform(object, (result, value, key) => {
    if (byteSizeOf(value) < chunkSize) return (result[key] = value)

    if (typeof value === "object") value = JSON.stringify(value)
    const chunks = value.match(RegExp(`.{1,${chunkSize}}`, "g"))
    return chunks.map((c, i) => (result[`${key}_${i}`] = c))
  })
}

// taken from https://stackoverflow.com/a/12205668
function byteSizeOf(string) {
  return encodeURI(string).split(/%..|./).length - 1
}

export default chunk
