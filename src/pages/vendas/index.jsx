import { useEffect, useState } from "react"
import api from "../../services/api"
import { Box, Button, LinearProgress, Stack, TextField } from "@mui/material"
import Tabela from "./tabela"
import AdicionarEditar from "./adicionarEditar"

export default function vendas() {
    const [vendas, setVendas] = useState([])
    const [totalPaginas, setTotalPaginas] = useState(1)
    const [pagina, setPagina] = useState(1)
    const [vendaPesquisar, setVendaPesquisar] = useState(null)
    const [showCadastroEditar, setShowCadastroEditar] = useState(false)
    const [vendaEditar, setVendaEditar] = useState(null)
    async function BuscarBanco() {
        let params = { _page: pagina, _per_page: 5 }
        if (vendaPesquisar) {
            params["id:contains"] = vendaPesquisar;
        }
        try {
            let retorno = await api.get("/vendas", { params: params })
            setTotalPaginas(retorno.data.pages)
            setVendas(retorno.data.data)
            console.log(retorno.data.data)
        }
        catch (erro) {
            console.log(erro.name)
        }
    }

    useEffect(() => {
        BuscarBanco()
    }, [pagina, vendaPesquisar])

    if (!vendas) {
        return <LinearProgress />
    }
    function mudarPagina(novaPagina) {
        setPagina(novaPagina)
    }
    function onPesquisar(appData) {
        setVendaPesquisar(appData.get("venda"))

    }

    //excluir
    async function deletar(id) {
        try {
            let retorno = await api.delete(`/vendas/${id}`)
        }
        catch (erro) {
            alert("não foi possivel deletar, " + erro.name)
        }
        finally {
            BuscarBanco()
        }
    }
    //enviar cadastro ou editar
    async function enviar(venda) {
        //enviar
        try {
            if (venda.id) {
                console.log("tem id")
                let retorno = await api.put(`/vendas/${venda.id}`, venda)

            } else {
                let retorno = await api.post(`/vendas`, venda)
                console.log("não tem id")
            }
        } catch (erro) {
            alert("não foi possivel enviar dados, " + erro.name)
        }
        finally {
            setVendaEditar(null)
            setShowCadastroEditar(false)
            BuscarBanco()
        }
    }

    //iniciar edição
    async function iniciarEdicao(id) {
        try {
            let retorno = await api.get(`/vendas/${id}`)
            setVendaEditar(retorno.data)
            setShowCadastroEditar(true)
        } catch (erro) {
            alert("não foi possivel editar, " + erro.name)
        }

    }
    return <>
        {showCadastroEditar && (
            <AdicionarEditar
                venda={vendaEditar}
                onEnviar={enviar}
                onCancelar={() => {
                    setShowCadastroEditar(false);
                    setVendaEditar(null);
                }}
            />
        )}
        <Stack direction={"row"} sx={{ justifyContent: "space-between", alignItems: "end" }}>
            <Stack><h1>vendas</h1>
                <Button
                    onClick={() => {
                        setVendaEditar(null);
                        setShowCadastroEditar(true);
                    }}
                >
                    Adicionar venda
                </Button>
            </Stack>
            <form action={onPesquisar}>
                <TextField label="Pesquisar" variant="standard" name="venda" />
            </form>
        </Stack>
        <Tabela vendas={vendas}
            pagina={pagina}
            onMudarPagina={mudarPagina}
            totalPaginas={totalPaginas}
            onDeletar={deletar}
            onEditar={iniciarEdicao}
        />
    </>
}