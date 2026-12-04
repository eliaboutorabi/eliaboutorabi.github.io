<script lang="ts">
	import { tick } from 'svelte';
	import { BadgeCheck, BookOpenText, Download, X } from '@jis3r/icons';
	import type { Thesis } from '$lib/types/thesis';
	import './thesis.css';

	let { thesis, flipped = false }: { thesis: Thesis; flipped?: boolean } = $props();

	// The card shows the first five pages as a fanned stack, the cover on top.
	const fanPages = [5, 4, 3, 2, 1];
	const pages = $derived(Array.from({ length: thesis.pages }, (_, i) => i + 1));
	const ratio = $derived(thesis.pageSize.width / thesis.pageSize.height);

	let dialog = $state<HTMLDialogElement>();
	let stream = $state<HTMLDivElement>();
	let open = $state(false);
	let expanded = $state(false);

	async function openReader(event: MouseEvent) {
		// A modified click keeps the link's own behaviour: the PDF in a new tab.
		if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
			return;
		}
		if (!dialog) return;

		event.preventDefault();
		open = true;
		expanded = false;
		// Let the room's contents render first, so focus lands on its close button.
		await tick();
		dialog.showModal();
	}

	function closeReader() {
		dialog?.close();
	}

	function dismiss(event: MouseEvent) {
		// A click on the room itself, between the pages and the text, closes it.
		if (!(event.target as HTMLElement).closest('[data-keep]')) closeReader();
	}

	function pageStep() {
		const first = stream?.querySelector('figure');
		return first ? first.getBoundingClientRect().width + 22 : 400;
	}

	function onkeydown(event: KeyboardEvent) {
		if (!stream) return;

		if (event.key === 'ArrowRight') stream.scrollBy({ left: pageStep(), behavior: 'smooth' });
		else if (event.key === 'ArrowLeft') stream.scrollBy({ left: -pageStep(), behavior: 'smooth' });
		else if (event.key === 'Home') stream.scrollTo({ left: 0, behavior: 'smooth' });
		else if (event.key === 'End') stream.scrollTo({ left: stream.scrollWidth, behavior: 'smooth' });
		else return;

		event.preventDefault();
	}

	// A mouse wheel turns the pages sideways; at either end it scrolls the room as usual.
	$effect(() => {
		const row = stream;
		if (!row) return;

		function onwheel(event: WheelEvent) {
			if (event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;

			const max = row!.scrollWidth - row!.clientWidth;
			const atEnd = event.deltaY > 0 ? row!.scrollLeft >= max - 1 : row!.scrollLeft <= 0;
			if (atEnd) return;

			event.preventDefault();
			row!.scrollLeft += event.deltaY;
		}

		row.addEventListener('wheel', onwheel, { passive: false });
		return () => row.removeEventListener('wheel', onwheel);
	});
</script>

<article class="project-card project-feature thesis-card reveal" class:flipped>
	<div class="feature-media thesis-media">
		<a
			class="thesis-deck"
			href={thesis.pdf}
			target="_blank"
			rel="noopener"
			aria-label={thesis.read}
			onclick={openReader}
		>
			<span class="thesis-fan" style:--page-ratio={ratio}>
				{#each fanPages as n (n)}
					<img
						src="{thesis.images}/fan-{n}.jpg"
						alt=""
						style:--i={n - 1}
						loading="lazy"
						decoding="async"
					/>
				{/each}
			</span>
			<span class="thesis-deck-hint">
				<BookOpenText size={15} strokeWidth={2.1} animate={false} />
				<span>{thesis.read}</span>
			</span>
		</a>

		<div class="feature-figures">
			{#each thesis.figures as figure (figure.label)}
				<div>
					<strong>{figure.value}</strong>
					<span>{figure.label}</span>
				</div>
			{/each}
		</div>
	</div>

	<div class="feature-copy">
		<div class="project-meta">
			<small>{thesis.meta}</small>
		</div>
		<h3>{thesis.title}</h3>
		<p class="project-subtitle thesis-subtitle">{thesis.subtitle}</p>
		<p class="feature-lede">{thesis.summary}</p>

		<ul class="feature-points">
			{#each thesis.points as point (point)}
				<li>
					<BadgeCheck size={16} strokeWidth={2.1} animate={false} />
					<span>{point}</span>
				</li>
			{/each}
		</ul>

		<div class="project-tags">
			{#each thesis.tags as tag (tag)}
				<span>{tag}</span>
			{/each}
		</div>

		<div class="project-actions">
			<a
				class="button project-button button-primary"
				href={thesis.pdf}
				target="_blank"
				rel="noopener"
				onclick={openReader}
			>
				<BookOpenText size={16} strokeWidth={2.1} animate={false} />
				<span>{thesis.read}</span>
			</a>
			<a class="button project-button button-secondary" href={thesis.pdf} download>
				<Download size={16} strokeWidth={2.1} animate={false} />
				<span>{thesis.download}</span>
			</a>
		</div>

		<p class="project-note">{thesis.credit}</p>
	</div>
</article>

<dialog
	class="thesis-reader"
	aria-labelledby="thesis-reader-title"
	bind:this={dialog}
	onclose={() => (open = false)}
	onclick={dismiss}
	{onkeydown}
>
	{#if open}
		<button
			class="thesis-reader-close"
			type="button"
			aria-label={thesis.close}
			onclick={closeReader}
		>
			<X size={18} strokeWidth={2.2} animate={false} />
		</button>

		<div class="thesis-reader-head" data-keep>
			<p class="thesis-reader-venue">{thesis.venue}</p>
			<h2 id="thesis-reader-title">{thesis.title}</h2>
			<p class="thesis-reader-subtitle">{thesis.subtitle}</p>
			<p class="thesis-reader-author">{thesis.author}</p>

			<div class="thesis-reader-abstract" class:expanded>
				{#each thesis.abstract as paragraph (paragraph)}
					<p>{paragraph}</p>
				{/each}
				{#if thesis.note}
					<p class="thesis-reader-note">{thesis.note}</p>
				{/if}
			</div>
			<button
				class="thesis-reader-more"
				type="button"
				aria-expanded={expanded}
				onclick={() => (expanded = !expanded)}
			>
				{expanded ? thesis.less : thesis.more}
			</button>

			<div class="thesis-reader-actions">
				<a class="button project-button button-primary" href={thesis.pdf} download>
					<Download size={16} strokeWidth={2.1} animate={false} />
					<span>{thesis.download}</span>
				</a>
				<span class="thesis-reader-count">{thesis.pageCount}</span>
			</div>
		</div>

		<!-- The thesis is written left to right, so its pages run that way in both languages. -->
		<div class="thesis-reader-stream" dir="ltr" bind:this={stream} style:--page-ratio={ratio}>
			{#each pages as n (n)}
				<figure data-keep>
					<a href="{thesis.pdf}#page={n}" target="_blank" rel="noopener">
						<img
							src="{thesis.images}/pages/page-{n}.jpg"
							alt="{thesis.pageLabel} {n}"
							width={thesis.pageSize.width}
							height={thesis.pageSize.height}
							loading={n <= 3 ? 'eager' : 'lazy'}
							decoding="async"
						/>
					</a>
					<figcaption>{n}</figcaption>
				</figure>
			{/each}
		</div>
	{/if}
</dialog>
