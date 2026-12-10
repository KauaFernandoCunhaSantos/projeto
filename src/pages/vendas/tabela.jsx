import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, IconButton, Pagination, Table, TableBody, TableCell, TableFooter, TableHead, TableRow } from "@mui/material";
import DeleteIcon from '@mui/icons-material/Delete';
import EditSquareIcon from '@mui/icons-material/EditSquare';
import { useEffect, useState } from "react";
import api from "../../services/api";
import Produtos from "./produtos";
export default function Tabela(props) {
    const [vendaDeletar, setVendaDeletar] = useState(null)
    const [clientes, setClientes] = useState([])
    const [produtos, setProdutos] = useState([])
    const [vendaProdutos, setVendaProdutos] = useState(false)
    async function buscarNomes() {
        try {
            let promessas = props.vendas.map(async (venda) => {
                let retorno = await api.get(`/clientes/${venda.idCliente}`)
                return retorno.data
            })

            let nomes = await Promise.all(promessas)
            setClientes(nomes)
            console.log(nomes)
        } catch (erro) {
            console.log(erro.name || erro.message)
        }

    }
    async function buscarProdutos() {
        try {
            let retorno = await api.get(`/produtos`)
            setProdutos(retorno.data)
        } catch (erro) {
            console.log(erro.message || erro);
        }
    }

    useEffect(() => {
        buscarNomes();
        buscarProdutos()
    }, [props.vendas])

    return <>
        {vendaProdutos && (
            <Produtos
                venda={vendaProdutos}
                produtos={produtos}
                onFechar={() => setVendaProdutos(false)}
            />
        )}
        {vendaDeletar && <Dialog open >
            <DialogTitle>Confirmação de exclusão</DialogTitle>
            <DialogContent>
                <DialogContentText>Tem certeza que quer excluir a venda {vendaDeletar.id}?</DialogContentText>
            </DialogContent>
            <DialogActions>
                <Button color="error" onClick={() => {
                    props.onDeletar(vendaDeletar.id)
                    setVendaDeletar(null)
                }}>Confirmar</Button>
                <Button onClick={() => setVendaDeletar(null)}>Cancelar</Button>
            </DialogActions>
        </Dialog>}
        <Table>
            <TableHead>
                <TableRow>
                    <TableCell>ID</TableCell>
                    <TableCell>Data e hora</TableCell>

                    <TableCell>Cliente</TableCell>
                    <TableCell>Quantidade de itens</TableCell>
                    <TableCell>Total</TableCell>
                    <TableCell>Produtos</TableCell>
                    <TableCell>Ação</TableCell>
                </TableRow>
            </TableHead>
            <TableBody>
                {props.vendas.map((venda) => {
                    let quantidadeTotal = venda.produtos.reduce(
                        (total, produto) => total + (Number(produto.quantidade) || 0),
                        0
                    )

                    let dataHora = venda.data
                        ? new Date(venda.data).toLocaleString("pt-BR", {
                            dateStyle: "short",
                            timeStyle: "short",
                            timeZone: "America/Sao_Paulo",
                        })
                        : ""

                    let valorTotal = venda.produtos.reduce((acc, item) => {
                        const produtoInfo = produtos.find((produto) => produto.id === item.idProduto);
                        const precoUnitario = Number(produtoInfo?.valor) || 0;
                        const quantidade = Number(item.quantidade) || 0;
                        return acc + precoUnitario * quantidade;
                    }, 0)

                    let valorFormatado = valorTotal.toLocaleString("pt-BR", {
                        style: "currency",
                        currency: "BRL",
                    })
                    return (
                        <TableRow key={venda.id}>
                            <TableCell>{venda.id}</TableCell>
                            <TableCell>{dataHora}</TableCell>
                            <TableCell>
                                {clientes.find((cliente) => cliente.id === venda.idCliente)?.nome}
                            </TableCell>
                            <TableCell>{quantidadeTotal}</TableCell>
                            <TableCell>{valorFormatado}</TableCell>
                            <TableCell><Button onClick={() => setVendaProdutos(venda.id)} color="info">Ver produtos</Button></TableCell>
                            <TableCell><IconButton onClick={()=>props.onEditar(venda.id)} color="info">
                                <EditSquareIcon />
                                </IconButton>
                                <IconButton onClick={()=>setVendaDeletar(venda)} color="warning">
                                <DeleteIcon />
                                </IconButton>
                            </TableCell>
                        </TableRow>
                    );
                })}
            </TableBody>



        </Table>
        <Pagination count={props.totalPaginas} page={props.pagina} onChange={(evento, novaPagina) => props.onMudarPagina(novaPagina)} />

    </>
}