import { useEffect, useState } from "react"
import api from "../../services/api"
import { Box, Button, LinearProgress, Stack, TextField } from "@mui/material"
import Tabela from "./tabela"
import CadastroEditar from "./cadastroEditar"

export default function Clientes() {
    const [clientes, setClientes] = useState([])
    const [totalPaginas, setTotalPaginas] = useState(1)
    const [pagina, setPagina] = useState(1)
    const [clientePesquisar, setClientePesquisar] = useState(null)
    const [showCadastroEditar, setShowCadastroEditar] = useState(false)
    const [clienteEditar, setClienteEditar] = useState(false)
    
    async function BuscarBanco() {
        let params = { _page: pagina, _per_page: 5 }
        if(clientePesquisar){
            let pesquisa = clientePesquisar.replace(/\D/g, "")
            if(pesquisa == ""){
             params["nome:contains"]=clientePesquisar;}
            else{
            params["cpf:contains"]=clientePesquisar
            }
        }
        try{
        let retorno = await api.get("/clientes", { params: params })
        setTotalPaginas(retorno.data.pages)
        setClientes(retorno.data.data)
        }
        catch(erro){
            console.log(erro.name)
        }
    }

    useEffect(() => {
        BuscarBanco()
    }, [pagina, clientePesquisar])

    if(!clientes){
      return<LinearProgress/>
    }
    function mudarPagina(novaPagina){
        setPagina(novaPagina)
    }
    function onPesquisar(appData){
        setClientePesquisar(appData.get("cliente"))
        
    }

    //excluir
    async function deletar(id){
        try{
        let retorno = await api.delete(`/clientes/${id}`)
        }
        catch(erro){
            alert("não foi possivel deletar, "+erro.name)
        }
        finally{
            BuscarBanco()
        }
    }
    //enviar cadastro ou editar
    async function enviar(cliente){
        //enviar
        try{if(cliente.id){
            console.log("tem id")
            let retorno = await api.put(`/clientes/${cliente.id}`, cliente)
           
        }else{
            let retorno = await api.post(`/clientes`, cliente)
            console.log("não tem id")
        }
        }catch(erro)
        {
           alert("não foi possivel enviar dados, "+ erro.name)
        }
        finally{
            setClienteEditar(null)
            setShowCadastroEditar(false)
            BuscarBanco()
        }
    }

    //iniciar edição
    async function iniciarEdicao(id){
        try{
        let retorno = await api.get(`/clientes/${id}`)
        let clienteFormatado = retorno.data
        clienteFormatado.cpf = clienteFormatado.cpf.replace(/\D/g, "")
        
        setClienteEditar(clienteFormatado)
        setShowCadastroEditar(true)
        }catch(erro){
            alert("não foi possivel editar, "+ erro.name)
        }
    }
    return <>
    {showCadastroEditar&&<CadastroEditar onCancelar={()=>{setShowCadastroEditar(false)
                                                        setClienteEditar(null)
                                                    }}
                                        onEnviar={enviar}
                                        cliente={clienteEditar}
        />}
    <Stack direction={"row"} sx={{justifyContent:"space-between", alignItems:"end"}}>
        <Stack><h1>Clientes</h1>
        <Button onClick={()=>setShowCadastroEditar(true)} color="info">Adicionar Cliente</Button>
        </Stack>
        <form action={onPesquisar}>
        <TextField label="Pesquisar" variant="standard" name="cliente"/>
        </form>
    </Stack>
        <Tabela clientes={clientes}
                pagina={pagina}
                onMudarPagina={mudarPagina}
                totalPaginas={totalPaginas}
                onDeletar={deletar}
                onEditar={iniciarEdicao}
        />
    </>
}