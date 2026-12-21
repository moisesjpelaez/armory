import {GraphicsApi} from './GraphicsApi';
import {Platform} from './Platform';

export function graphicsApi(platform: string): string {
	switch (platform) {
	case Platform.Android:
	case Platform.HTML5:
	case Platform.DebugHTML5:
	case Platform.Linux:
		return GraphicsApi.OpenGL;
	case Platform.tvOS:
	case Platform.iOS:
	case Platform.OSX:
		return GraphicsApi.Metal;
	case Platform.Windows:
		return GraphicsApi.Direct3D11;
	default:
		return platform;
	}
}
