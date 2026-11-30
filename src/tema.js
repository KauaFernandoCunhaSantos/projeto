import { createTheme } from "@mui/material";

const themeOptions = {
    palette: {
        mode: 'light',
        primary: {
            main: 'rgb(255, 162, 41)'
        },
        background: {
            default: '#ffffff'
        },
        text: {
            primary: '#000000de'
        },
        secondary: {
            main: '#6ae9ff'
        },
        error: {
            main: '#ff0000'
        }
    }
};
      
const myTheme = createTheme(themeOptions);
export default myTheme