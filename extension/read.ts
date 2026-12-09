import { get_tts_config } from './config'
import { notify } from './notify'

const NORMAL_RATE = '+0%'

let current_audio: HTMLAudioElement | null = null

export
async function read_example_sentence(
	sentence: string | null,
	options?: { use_configured_rate?: boolean },
) {
	if (!sentence) {
		notify('当前卡片没有例句')
		return
	}

	const config = await get_tts_config()
	if (!config) {
		notify('请先配置 edge-tts 的 url_prefix、authentication 和 voice（点击打开选项）', {
			open_options: true,
		})
		return
	}

	stop_current()

	const rate = options?.use_configured_rate ? config.rate : NORMAL_RATE
	const url = `${config.url_prefix}/tts?${new URLSearchParams({
		text: sentence,
		voice: config.voice,
		rate,
	})}`

	const res = await fetch(url, {
		headers: { Authentication: config.authentication },
	})
	if (res.status === 401) {
		notify('edge-tts 未授权，请检查 authentication', {
			open_options: true,
		})
		return
	}
	if (!res.ok) {
		notify(`朗读失败：HTTP ${res.status}`)
		console.error('tts failed', res.status, await res.text())
		return
	}

	const object_url = URL.createObjectURL(await res.blob())
	current_audio = new Audio(object_url)
	current_audio.onended = () => {
		URL.revokeObjectURL(object_url)
		current_audio = null
	}
	await current_audio.play()
}

function stop_current() {
	if (!current_audio)
		return
	current_audio.pause()
	URL.revokeObjectURL(current_audio.src)
	current_audio = null
}
