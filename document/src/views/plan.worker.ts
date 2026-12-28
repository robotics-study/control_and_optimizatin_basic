import {planned} from "../engine/tracking"

// iLQR은 약 0.1 s가 걸리므로 화면이 멈추지 않게 따로 계산한다.
postMessage(planned())
