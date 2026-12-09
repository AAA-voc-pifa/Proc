function normalize_prefix(raw: string) {
	return raw.trim().replace(/\/+$/, '')
}

export const DEFAULT_TTS_RATE = '-20%'
export const TTS_RATE_PATTERN = /^[+-]\d+%$/

export type TtsConfig = {
	url_prefix: string
	authentication: string
	voice: string
	rate: string
}

export type VocConfig = {
	url_prefix: string
	authentication: string
}

export
async function get_tts_config(): Promise<TtsConfig | null> {
	const { url_prefix, authentication, voice, rate } = await chrome.storage.local.get([
		'url_prefix',
		'authentication',
		'voice',
		'rate',
	])
	if (typeof url_prefix !== 'string' || !url_prefix.trim())
		return null
	if (typeof authentication !== 'string' || !authentication)
		return null
	if (typeof voice !== 'string' || !voice.trim())
		return null
	const normalized_rate = typeof rate === 'string' ? rate.trim() : ''
	return {
		url_prefix: normalize_prefix(url_prefix),
		authentication,
		voice: voice.trim(),
		rate: TTS_RATE_PATTERN.test(normalized_rate) ? normalized_rate : DEFAULT_TTS_RATE,
	}
}

export
async function set_tts_config(config: TtsConfig) {
	await chrome.storage.local.set({
		url_prefix: normalize_prefix(config.url_prefix),
		authentication: config.authentication,
		voice: config.voice.trim(),
		rate: config.rate.trim(),
	})
}

export
async function clear_tts_config() {
	await chrome.storage.local.remove([
		'url_prefix',
		'authentication',
		'voice',
		'rate',
	])
}

export
async function get_voc_config(): Promise<VocConfig | null> {
	const { voc_url_prefix, voc_authentication } = await chrome.storage.local.get([
		'voc_url_prefix',
		'voc_authentication',
	])
	if (typeof voc_url_prefix !== 'string' || !voc_url_prefix.trim())
		return null
	if (typeof voc_authentication !== 'string' || !voc_authentication)
		return null
	return {
		url_prefix: normalize_prefix(voc_url_prefix),
		authentication: voc_authentication,
	}
}

export
async function set_voc_config(config: VocConfig) {
	await chrome.storage.local.set({
		voc_url_prefix: normalize_prefix(config.url_prefix),
		voc_authentication: config.authentication,
	})
}

export
async function clear_voc_config() {
	await chrome.storage.local.remove(['voc_url_prefix', 'voc_authentication'])
}
