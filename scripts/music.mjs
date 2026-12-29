import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {strict as assert} from 'node:assert'

const read = file => readFileSync(new URL('../'+file,import.meta.url))
const tracks = JSON.parse(read('src/reading-tracks.json').toString())
const audioPath = track => 'assets/'+track.id+'-'+track.sha256.slice(0,8)+'.mp3'
export const musicFiles = tracks.map(audioPath)

function audioTags() {
  return tracks.map(track => {
    assert.match(track.id,/^[a-z-]+$/)
    const file = audioPath(track)
    const mp3 = read('public/'+file)
    assert(mp3.length > 100000 && mp3.length < 1500000, 'Check audio size '+file)
    assert.equal(createHash('sha256').update(mp3).digest('hex'),track.sha256,file)
    assert(read('dist/'+file).equals(mp3), 'Audio was not copied correctly '+file)
    return '<script type="audio/mpeg" id="music-'+track.id+'">'+mp3.toString('base64')+'</script>'
  }).join('\n')
}

export function embedMusic(html) {
  assert(html.includes('</body>') && !html.includes('<script type="audio/mpeg"'))
  return html.replace('</body>',()=>audioTags()+'</body>')
}

// Count only the exact, verified soundtrack bytes outside the site's original budget.
export function checkMusic() {
  const tags = audioTags()
  const online = read('dist/index.html').toString()
  assert(!online.includes('<script type="audio/mpeg"') && !/<(?:audio|link)[^>]+\.mp3/i.test(online))
  assert(read('dist/offline.html').includes(tags), 'Missing offline soundtrack')
  assert.equal(new Set(musicFiles).size,3)
  return Buffer.byteLength(tags)
}
