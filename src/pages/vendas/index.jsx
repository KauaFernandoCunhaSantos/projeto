import { useEffect, useState } from "react";
import api from "../../services/api";
import Tabela from "./tabela";

export default function Vendas(){
    const [pagina, setPagina] = useState(1)
    const [vendaPesquisar, setVendaPesquisar] = useState(null)
    const [totalPaginas, setTotalPaginas] = useState(0)
    const [vendas, setVendas] = useState([])
    async function BuscarBanco() {
        let params = { _page: pagina, _per_page: 5 }
        // if(vendaPesquisar){
        //      params["id:contains"]=vendaPesquisar;}
        
        try{
        let retorno = await api.get("/vendas", { params: params })
        setTotalPaginas(retorno.data.pages)
        setVendas(retorno.data.data)
        console.log(vendas)
        }
        catch(erro){
            console.log(erro.name)
        }}

        useEffect(()=>{
            BuscarBanco()
        }, [pagina, vendaPesquisar])
    
    return<>
    <h1>vendas</h1>
    <Tabela
    vendas={vendas}
    />
    </>
}