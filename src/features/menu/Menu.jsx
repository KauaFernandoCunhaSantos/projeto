import { AppBar, Box, Button, Toolbar, Typography, Dialog, DialogTitle, DialogContent, TextField, Stack, DialogActions } from "@mui/material";
import { Link } from "react-router";
import { useState } from "react";
//import { useNavigate } from "react-router";

 export function Login(props) {
    const [criarUsuario, setCriarUsuario] = useState(false)
    function enviar(formData) {
        
        let usuario = {
            username: formData.get("usuario"),
            password: formData.get("senha")

        }
        if(criarUsuario){
            usuario.criar = true
            setCriarUsuario(false)
        }
        
        // console.log(formData.get("senha"))
        //conso le.log(usuario)
        props.onEnviar(usuario)
    }
    return <>
        <Dialog open={true} >
            <DialogTitle>Login</DialogTitle>
            <form action={enviar}>
                <DialogContent>

                    <Stack>
                        <TextField id="usuario" label="usuario" variant="standard" type="text" name="usuario" required autoFocus/>
                        <TextField id="senha" label="senha" variant="standard" type="password" name="senha" required/>
                    </Stack>
                <Typography color="error">
                {props.mensagemErro}
                </Typography>
                </DialogContent>
                <DialogActions>
                    <Button color="info" type="Button" onClick={()=>setCriarUsuario(criarUsuario?false:true)}>{criarUsuario?"Cancelar":"Adicionar Usuario"}</Button>
                    <Button color="info" type="submit">{criarUsuario?"Criar":"Entrar"}</Button>
                </DialogActions>
            </form>


        </Dialog>
    </>
}

export default function Menu(props) {
    const [showLogin, setShowLogin] = useState(!props.usuario)
    const [mensagemErro, setMensagemErro] = useState("")


        async function enviarLogin(usuario){
        console.log(usuario)
        
        const resultado = await props.onLogar(usuario)
        
        if (resultado.ok) {
            setMensagemErro("")
        } else {
            setMensagemErro(resultado.mensagem)
        }
    }
    


    return <>
        {showLogin && <Login onEnviar={enviarLogin} mensagemErro={mensagemErro || props.erroConexao}/>}
        <Box sx={{ flexGrow: 1, justifyContent: "space-around" }}>
            <AppBar position="static">
                <Toolbar sx={{ display: "flex", justifyContent: "space-between", pr: "10vh" }}>

                    <Box sx={{ display: "flex", flexDirection: "row" }}>
                        <Button component={Link} to={"/"} color="inherit">
                        <Typography variant="h4" component="div" > Sistema vendas</Typography>
                        </Button>
                        {props.usuario && <>
                            <Button color="inherit" variant="text" size="large" component={Link} to={"/Clientes"}>Clientes</Button>
                            <Button color="inherit" variant="text" size="large" component={Link} to={"/Produtos"}>Produtos</Button>
                            <Button color="inherit" variant="text" size="large" component={Link} to={"/Vendas"}>Vendas</Button>
                        </>
                        }
                    </Box>
                    {props.erroConexao && <Typography color="error">{props.erroConexao}</Typography>}
                    <Stack direction={"row"} sx={{display:"flex",alignContent:"flex-end", justifyContent:"flex-end", alignItems:"center"}}>
                        {props.usuario&&<Typography>Bem vindo, {props.usuario?.username}!</Typography>}
                    {props.usuario?<Button color="inherit" variant="text" size="large" onClick={() => {props.logOut()}}>Sair</Button>:
                    <Button color="inherit" variant="text" size="large" onClick={() => setShowLogin(true)}>Login</Button>}
                    </Stack>


                </Toolbar>
            </AppBar>
        </Box>
    </>
}