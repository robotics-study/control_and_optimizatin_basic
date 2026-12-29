import "katex/dist/katex.min.css"
import "./style.css"
import {createRoot} from "react-dom/client"
import {BrowserRouter} from "react-router-dom"
import App from "./App"

// 배포하면 /control_and_optimizatin_basic/ 아래에, 개발 서버에서는 / 아래에 놓인다.
const base = window.location.pathname.startsWith("/control_and_optimizatin_basic") ? "/control_and_optimizatin_basic/" : "/"

createRoot(document.getElementById("root")!).render(<BrowserRouter basename={base}><App/></BrowserRouter>)
