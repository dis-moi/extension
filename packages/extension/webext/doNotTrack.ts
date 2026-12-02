// `window.doNotTrack` was Internet Explorer's and old Safari's spelling. The
// DOM typings dropped it; the browsers that set it did not all go away.
type WindowWithDoNotTrack = Window & { doNotTrack?: string | null };

function doNotTrack(): boolean {
  const dnt =
    (typeof window !== 'undefined' &&
      (window as WindowWithDoNotTrack).doNotTrack) ||
    navigator.doNotTrack;

  return dnt === '1' || dnt === 'yes';
}

export default doNotTrack;
