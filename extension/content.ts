import { observe_dom_change } from './dom-change'
import { read_example_sentence } from './read'
import { mount_toolbar } from './toolbar'
import { add_word, word_exists } from './voc'

let exist_seq = 0
/** null: 未加载到；true: 已在单词本；false: 不在单词本 */
let word_in_voc: boolean | null = null
let api: ReturnType<typeof observe_dom_change>

const toolbar = mount_toolbar({
	play_audio: () => api.play_audio(),
	read_example: options => {
		const use_configured_rate =
			options?.use_configured_rate === true || word_in_voc === false
		read_example_sentence(api.get_example_sentence(), {
			use_configured_rate,
		}).catch(console.error)
	},
	add_word: () => {
		add_word(api.get_word())
			.then(ok => {
				if (!ok)
					return
				word_in_voc = true
				toolbar.set_add_enabled(false)
			})
			.catch(console.error)
	},
})

api = observe_dom_change({
	on_word_change: word => {
		refresh_add_state(word).catch(console.error)
	},
})

async function refresh_add_state(word: string | null) {
	const seq = ++exist_seq
	word_in_voc = null
	toolbar.set_add_enabled(false)
	if (!word)
		return

	const exists = await word_exists(word)
	if (seq !== exist_seq)
		return
	word_in_voc = exists
	toolbar.set_add_enabled(exists === false)
}

console.log('PROC extension loaded')
