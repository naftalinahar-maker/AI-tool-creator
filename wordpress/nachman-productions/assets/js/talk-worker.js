/* Runs Drakey's AI brain (WebLLM) in the background so the page stays smooth. */
import { WebWorkerMLCEngineHandler } from '../vendor/web-llm.js';
var handler = new WebWorkerMLCEngineHandler();
self.onmessage = function (msg) { handler.onmessage(msg); };
