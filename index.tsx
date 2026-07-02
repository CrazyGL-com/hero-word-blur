import * as React from 'react';
import CrazyGLWrapper, { loadGoogleFont, useHeroAnimationFrame, useHeroReady, type HeroComponentProps } from '@crazygl/core';
import metadata from './metadata.json';
import './style.css';

const W: Record<string, string> = { '100': '100', '200': '200', '300': '300', '400': '400', '500': '500', '600': '600', '700': '700', '800': '800', '900': '900' };

function easeOutCubic(t: number) { return 1 - Math.pow(1 - t, 3); }

function WordBlurHero(props: HeroComponentProps & Record<string, any>) {
	const { rootRef, reducedMotion,
		heading = 'We design with intent and ship with confidence.', subheading = '',
		wordDuration = 700, staggerMs = 90, blurAmount = 18, yOffset = 24, loopDelay = 0,
		textColor = '#ffffff', subColor = '#9aa1ad',
		fontSize = 88, headingFontFamily = 'Inter', headingFontWeight = '700', lineHeight = 1.1,
		transparentBackground = false, bgColor = '#0a0c14',
	} = props;
	const weight = W[String(headingFontWeight)] ?? '700';
	useHeroReady(props);
	React.useEffect(() => { if (!headingFontFamily || headingFontFamily === 'Inherit') return; try { loadGoogleFont(headingFontFamily, { weights: ['400', '500', '600', '700', '800', '900'] }); } catch { /* */ } }, [headingFontFamily]);

	const words = React.useMemo(() => String(heading || '').split(/(\s+)/).filter((s) => s.length > 0), [heading]);
	const realIdxs = React.useMemo(() => words.map((w) => /^\s+$/.test(w) ? -1 : 1).reduce<number[]>((arr, v, i) => { if (v === 1) arr.push(i); return arr; }, []), [words]);
	const refs = React.useRef<(HTMLSpanElement | null)[]>([]);
	const subRef = React.useRef<HTMLDivElement | null>(null);
	const st = React.useRef({ t: 0, loop: 0 });

	useHeroAnimationFrame(rootRef, ({ delta }) => {
		if (reducedMotion) {
			for (const wi of realIdxs) { const el = refs.current[wi]; if (el) { el.style.opacity = '1'; el.style.filter = 'blur(0)'; el.style.transform = 'translateY(0)'; } }
			if (subRef.current) { subRef.current.style.opacity = '1'; }
			return;
		}
		st.current.t += delta;
		const wd = Math.max(0.12, wordDuration / 1000);
		const stg = Math.max(0, staggerMs / 1000);
		const totalIntro = wd + stg * Math.max(0, realIdxs.length - 1);
		let t = st.current.t;
		if (loopDelay > 0 && t > totalIntro + loopDelay) { st.current.t = 0; t = 0; }
		for (let k = 0; k < realIdxs.length; k++) {
			const wi = realIdxs[k]!;
			const start = k * stg;
			const local = Math.max(0, Math.min(1, (t - start) / wd));
			const e = easeOutCubic(local);
			const el = refs.current[wi];
			if (!el) continue;
			el.style.opacity = `${e}`;
			el.style.filter = `blur(${(1 - e) * blurAmount}px)`;
			el.style.transform = `translateY(${(1 - e) * yOffset}px)`;
		}
		if (subRef.current) {
			const subStart = realIdxs.length * stg;
			const lo = Math.max(0, Math.min(1, (t - subStart) / wd));
			subRef.current.style.opacity = `${lo}`;
		}
	});

	const ff = headingFontFamily && headingFontFamily !== 'Inherit' ? `"${headingFontFamily}", system-ui` : 'system-ui';

	return (
		<>
			<crazygl-stage style={{ background: transparentBackground ? 'transparent' : bgColor }} />
			<crazygl-content>
				<div className="crazygl-wbl-wrap" style={{ fontFamily: ff, fontWeight: weight, fontSize: `${Math.max(14, fontSize)}px`, lineHeight, color: textColor }}>
					{words.map((w, i) => /^\s+$/.test(w) ? (
						<span key={i}>{w}</span>
					) : (
						<span key={i} ref={(el) => { refs.current[i] = el; }} className="crazygl-wbl-w">{w}</span>
					))}
				</div>
				{String(subheading).trim() ? <div ref={subRef} className="crazygl-wbl-sub" style={{ color: subColor }}>{subheading}</div> : null}
			</crazygl-content>
		</>
	);
}

export default function WordBlur(props: any) { return <CrazyGLWrapper hero={WordBlurHero} metadata={metadata as any} {...props} />; }
export { metadata };
