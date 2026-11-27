import {Button,Dialog,DialogActions,DialogContent,DialogTitle,Table,TableBody,TableCell,TableHead,TableRow,Typography} from "@mui/material";
import api from "../../services/api";
import { useEffect, useState } from "react";

export default function Produtos(props) {
    const [venda, setVenda] = useState(null);

    async function produtoVer() {
        try {
            let retorno = await api.get(`/vendas/${props.venda}`);
            setVenda(retorno.data)
        } catch (erro) {
            console.log(erro.name)
        }
    }

    useEffect(() => {
        if (props.venda) {
            produtoVer()
        }
    }, [props.venda])

    let itensVenda = venda?.produtos || [];

    let valorTotal = itensVenda.reduce((acc, item) => {
        const produtoInfo = props.produtos.find((produto) => produto.id === item.idProduto)
        const precoUnitario = Number(produtoInfo?.valor) || 0
        const quantidade = Number(item.quantidade) || 0
        return acc + precoUnitario * quantidade
    }, 0)

    let valorFormatado = valorTotal.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
    })

    return (
        <Dialog open onClose={props.onFechar} maxWidth="md" fullWidth>
            <DialogTitle>Produtos Venda - {venda?.id ?? props.venda}</DialogTitle>
            <DialogContent>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>ID</TableCell>
                            <TableCell>Nome</TableCell>
                            <TableCell>Estoque</TableCell>
                            <TableCell>Quantidade</TableCell>
                            <TableCell>Valor unitário</TableCell>
                            <TableCell>Subtotal</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {itensVenda.map((item) => {
                            const produtoInfo = props.produtos.find(
                                (produto) => produto.id === item.idProduto
                            )
                            const precoUnitario = Number(produtoInfo?.valor) || 0
                            const quantidade = Number(item.quantidade) || 0
                            const subtotal = precoUnitario * quantidade

                            return (
                                <TableRow key={item.idProduto}>
                                    <TableCell>{produtoInfo?.id ?? item.idProduto}</TableCell>
                                    <TableCell>{produtoInfo?.nome}</TableCell>
                                    <TableCell>{produtoInfo?.estoque}</TableCell>
                                    <TableCell>{quantidade}</TableCell>
                                    <TableCell>
                                        {precoUnitario.toLocaleString("pt-BR", {
                                            style: "currency",
                                            currency: "BRL",
                                        })}
                                    </TableCell>
                                    <TableCell>
                                        {subtotal.toLocaleString("pt-BR", {
                                            style: "currency",
                                            currency: "BRL",
                                        })}
                                    </TableCell>
                                </TableRow>
                            );
                        })}
                    </TableBody>
                </Table>
            </DialogContent>
            <DialogActions sx={{ justifyContent: "space-between", px: 3, py: 2 }}>
                <Typography variant="subtitle1" fontWeight="bold">
                    Total: {valorFormatado}
                </Typography>
                <Button onClick={props.onFechar}>Fechar</Button>
            </DialogActions>
        </Dialog>
    );
}