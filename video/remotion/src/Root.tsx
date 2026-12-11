import {Composition} from 'remotion';
import {Overlay} from './Overlay';
import captions from '../../data/captions.json';
import chips from '../../data/chips.json';

export const FPS = 30;
export const TOTAL_SECONDS = 253.5;

export const Root = () => (
  <Composition
    id="ObuntuOverlay"
    component={Overlay}
    width={1080}
    height={1920}
    fps={FPS}
    durationInFrames={Math.round(TOTAL_SECONDS * FPS)}
    defaultProps={{captions, chips}}
  />
);
