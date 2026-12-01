/** The master's thesis: its card on the page and the reading room it opens. */

/** Locale-independent facts about the thesis files under `static/media/thesis`. */
export type ThesisFile = {
	/** The PDF itself, offered as a download and as the card's plain link. */
	pdf: string;
	/** Folder holding `fan-{1..5}.jpg` and `pages/page-{n}.jpg`. */
	images: string;
	pages: number;
	/** Pixel size of the page images, so the layout is reserved before they load. */
	pageSize: { width: number; height: number };
};

export type Thesis = ThesisFile & {
	/** Section heading. */
	kicker: string;
	heading: string;
	intro: string;
	/** Card. */
	meta: string;
	title: string;
	subtitle: string;
	credit: string;
	summary: string;
	points: string[];
	figures: Array<{ value: string; label: string }>;
	tags: string[];
	read: string;
	download: string;
	/** Reading room. */
	venue: string;
	author: string;
	abstract: string[];
	/** Optional remark under the abstract, e.g. the language the thesis is written in. */
	note?: string;
	more: string;
	less: string;
	close: string;
	pageCount: string;
	/** Prefix for a page image's alt text, followed by its number. */
	pageLabel: string;
};
