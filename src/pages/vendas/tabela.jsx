import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, IconButton, Pagination, Table, TableBody, TableCell, TableFooter, TableHead, TableRow } from "@mui/material";
import DeleteIcon from '@mui/icons-material/Delete';
import EditSquareIcon from '@mui/icons-material/EditSquare';
import { useEffect, useState } from "react";
import api from "../../services/api";
export default function Tabela(props){
    const [vendaDeletar, setVendaDeletar] = useState(null)
    const [clientes, setClientes] = useState([])

  async function buscarNomes() {try{
  let promessas = props.vendas.map(async (venda) => {
    let retorno = await api.get(`/clientes/${venda.idCliente}`)
    return retorno.data
  })

  let nomes = await Promise.all(promessas)
  setClientes(nomes)
  console.log(nomes)
}catch(erro){
    console.log(erro.nome)
}

}

useEffect(() => {
        buscarNomes()
    }, [props.vendas])
    
    return<>
    
    {vendaDeletar&&<Dialog open >
            <DialogTitle>Confirmação de exclusão</DialogTitle>
            <DialogContent>
                <DialogContentText>Tem certeza que quer excluir a venda {vendaDeletar.id}?</DialogContentText>
            </DialogContent>
            <DialogActions>
                <Button color="error" onClick={()=>{props.onDeletar(vendaDeletar.id)
                    setVendaDeletar(null)
                }}>Confirmar</Button>
                <Button onClick={()=>setVendaDeletar(null)}>Cancelar</Button>
            </DialogActions>
        </Dialog>}
        <Button onClick={buscarNomes}>so pra testar</Button>
        <Table>
            <TableHead>
                <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell>Cliente</TableCell>
                    <TableCell>Produtos</TableCell>
                </TableRow>
            </TableHead>
            <TableBody>
                {props.vendas.map((venda)=><TableRow key={venda.id}>
                    <TableCell>{venda.id}</TableCell>
                    <TableCell>{clientes.find((cliente) => cliente.id === venda.idCliente)?.nome}</TableCell>
                    
                </TableRow>)}
            </TableBody>
            
               
            
        </Table>
         <Pagination count={props.totalPaginas} page={props.pagina} onChange={(evento, novaPagina)=>props.onMudarPagina(novaPagina)}/>

    </>
}