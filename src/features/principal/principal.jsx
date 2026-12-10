import { Navigate, Outlet, Route, Routes, useLocation } from "react-router"
import Menu, { Login } from "../menu/Menu"
import Clientes from "../../pages/clientes/index.jsx"
import Produtos from "../../pages/produtos/index.jsx"
import Vendas from "../../pages/vendas/index.jsx"
import Home from "../../pages/home/index.jsx"
import { useEffect, useState } from "react"
import api from "../../services/api.js"
import { LinearProgress } from "@mui/material"

function RotaSegura(props) {
    if (props.usuario) {
        return <Outlet />
    } else {
        return <Navigate to="/" replace />
    }
}

function servidorIndisponivel(erro) {
    const status = erro?.response?.status
    return !erro?.response || erro?.code === "ERR_NETWORK" || [502, 503, 504].includes(status)
}

export default function Principal() {
    const [carregando, setCarregando] = useState(true)
    const local = useLocation()
    const [usuario, setUsuario] = useState(null)
    const [erroConexao, setErroConexao] = useState("")
    async function logar(user) {
        try {
            if (user.criar) {
                let usuario = {
                    username:user.username,
                    password:user.password
                }
                let retorno = await api.post("/users",usuario)
    
             }
            else {
                let retorno = await api.post("/auth/login/", user);
                console.log(retorno.data)

                await verificarAutenticacao()
              
            }
                        return { ok: true }
        }
        catch (erro) {
            console.log("erro:", erro.code, erro.response?.status, erro)
            if (servidorIndisponivel(erro)) {
                return { ok: false, mensagem: "Não foi possível conectar ao servidor. Verifique se ele está ligado e tente novamente." }
            }
            return { ok: false, mensagem: "Usuario ou senha incorreto" }
        }

    }

    async function logOut() {
        let retorno = await api.post("/auth/logout")
        console.log(retorno.data)
        verificarAutenticacao()
        setUsuario(false)
    }


    async function verificarAutenticacao() {
        setCarregando(true)
        try {
            let retorno = await api.get("/auth/me")
            setUsuario(retorno.data)
            setErroConexao("")
        }

        catch (erro) {
            console.log("erro:", erro.code, erro.response?.status, erro)
            setUsuario(null)
            if (servidorIndisponivel(erro)) {
                setErroConexao("Não foi possível conectar ao servidor. Verifique se ele está ligado.")
            } else {
                setErroConexao("")
            }
        }
        finally {
            setCarregando(false)
        }

    }

    useEffect(() => {
        verificarAutenticacao()
    }, [local.pathname])

    if (carregando) {
        return <LinearProgress />
    }


    return <><Menu usuario={usuario} onLogar={logar} logOut={logOut} erroConexao={erroConexao} />

        <Routes>
            <Route index element={<Home usuario={usuario} />} />
            <Route path="/login" element={<Login />} />

            <Route element={<RotaSegura usuario={usuario} />}>
                <Route path="/Clientes" element={<Clientes />} />
                <Route path="/Produtos" element={<Produtos />} />
                <Route path="/Vendas" element={<Vendas />} />
            </Route>
        </Routes>
    </>
}