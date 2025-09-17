
import { AspectRatio, LightingStyle, CameraPerspective } from './types';

export const ASPECT_RATIOS: AspectRatio[] = [
  { label: 'Square (1:1)', value: '1:1 square', ratio: '1:1' },
  { label: 'Portrait (4:5)', value: '4:5 portrait', ratio: '4:5' },
  { label: 'Landscape (16:9)', value: '16:9 landscape', ratio: '16:9' },
  { label: 'Wide (21:9)', value: '21:9 wide cinematic', ratio: '21:9' },
];

export const LIGHTING_STYLES: LightingStyle[] = [
  { label: 'Studio Light', value: 'bright, clean studio lighting' },
  { label: 'Natural Light', value: 'soft, natural daylight' },
  { label: 'Dramatic Light', value: 'dramatic, high-contrast lighting with deep shadows' },
  { label: 'Cinematic', value: 'moody, cinematic lighting' },
  { label: 'Backlit', value: 'backlit with a soft glow' },
];

export const CAMERA_PERSPECTIVES: CameraPerspective[] = [
  { label: 'Eye-Level', value: 'eye-level shot' },
  { label: 'High-Angle', value: 'high-angle shot, looking down' },
  { label: 'Low-Angle', value: 'low-angle shot, looking up' },
  { label: 'Dutch Angle', value: 'dutch angle, tilted shot' },
  { label: 'Close-up', value: 'detailed close-up shot' },
];
