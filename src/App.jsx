import Principal from "./features/principal/principal"
import { BrowserRouter } from "react-router"
import { ThemeProvider, CssBaseline } from "@mui/material"
import myTheme from "./tema.js" // ajuste o caminho para onde você salvou e exportou myTheme

export default function App(){

    return<>
    <BrowserRouter>
        <ThemeProvider theme={myTheme}>
            <CssBaseline />
            <Principal/>
        </ThemeProvider>
    </BrowserRouter>
    </>
}