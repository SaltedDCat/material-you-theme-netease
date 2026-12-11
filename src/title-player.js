import './title-player.scss';

// Keep the original player nodes and delegated events. Measure the two groups
// flanking the draggable space, including buttons added by other plugins.
export function initTitlePlayer(header) {
	const body = document.body;
	const left = '.m-logo, .m-hst, .m-sch, .j-listentosong';
	const right = '.m-tool > *, .m-winctrl';
	const layout = () => {
		if (!body.matches('.bottombar-at-top:not(.mq-playing)')) {
			body.classList.toggle('md-player-compact', false);
			body.style.removeProperty('--md-player-width');
			body.style.removeProperty('--md-player-left');
			body.style.removeProperty('--md-player-scale');
			return;
		}
		const edge = (selector, side, extreme, initial) => {
			let value = initial;
			for (const element of header.querySelectorAll(selector)) {
				const rect = element.getBoundingClientRect();
				if (rect.width && rect.height && rect.height <= 60 && rect.top < 60 && rect.bottom > 0) {
					value = extreme(value, rect[side]);
				}
			}
			return value;
		};

		const start = edge(left, 'right', Math.max, 0) + 10;
		const end = edge(right, 'left', Math.min, window.innerWidth) - 10;
		// Prefer the window centre. Shift only when a side would cover controls.
		const available = Math.max(1, end - start);
		const centered = 2 * Math.min(window.innerWidth / 2 - start, end - window.innerWidth / 2);
		const minimum = available >= 685 ? 685 : 400;
		const span = Math.min(960, available, Math.max(minimum, centered));
		const x = Math.max(start, Math.min((window.innerWidth - span) / 2, end - span));
		const width = Math.max(340, span);
		body.style.setProperty('--md-player-scale', span / width);
		body.style.setProperty('--md-player-left', x + 'px');
		body.style.setProperty('--md-player-width', width + 'px');
		body.classList.toggle('md-player-compact', width < 685);
	};

	const sizes = new ResizeObserver(layout);
	const observeControls = () => {
		sizes.disconnect();
		sizes.observe(header);
		header.querySelectorAll(left + ', ' + right).forEach(el => sizes.observe(el));
		layout();
	};
	observeControls();
	new MutationObserver(records => {
		if (records.some(record => !record.target.closest('#md-settings-menu-container'))) {
			observeControls();
		}
	}).observe(header, { childList: true, subtree: true });
	new MutationObserver(layout).observe(body, { attributes: true, attributeFilter: ['class'] });
}
