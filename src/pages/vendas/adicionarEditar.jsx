import { Autocomplete, Button, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, TextField } from "@mui/material";
import api from "../../services/api";
import { useEffect, useState } from "react";
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';

export default function AdicionarEditar(props) {
    const [clientes, setClientes] = useState([])
    const [produtos, setProdutos] = useState([])
    const [produtosEscolhidos, setProdutosEscolhidos] = useState([])

    useEffect(() => {
        async function buscarBanco() {
            try {
                let clientes = await api.get(`/clientes/`)
                let produtos = await api.get(`/produtos/`)
                setClientes(clientes.data)
                setProdutos(produtos.data)
            } catch (erro) {
                console.log(erro.name)
            }
        }
        buscarBanco();
    }, []);

    function adicionarProduto() {
        let novosProdutos = [...produtosEscolhidos, null]
        setProdutosEscolhidos(novosProdutos)
    }

    function alterarProduto(indice, novoValor) {
        let novosProdutos = [...produtosEscolhidos]
        novosProdutos[indice] = novoValor
        setProdutosEscolhidos(novosProdutos)
    }

    function removerProduto(indiceExcluir) {
        let novosProdutos = produtosEscolhidos.filter(function (valorElemento, indice) {
            return indice != indiceExcluir
        })
        setProdutosEscolhidos(novosProdutos)
    }

    return (
        <>
            <Dialog open fullWidth>
                <DialogTitle>Editar venda {props.venda?.id}</DialogTitle>
                <DialogContent>
                    <Autocomplete
                        options={clientes}
                        getOptionLabel={(option) => option?.nome || ""}
                        renderInput={(params) => <TextField {...params} label="Cliente" />}
                    />

                    <br />

                    <div>
                        <span>Produtos: </span>
                        <IconButton type="button" onClick={adicionarProduto}><AddIcon/></IconButton>
                    </div>

                    {produtosEscolhidos.map((produto, indice) => (
                        <div key={indice} style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "8px" }}>
                            <Autocomplete
                                fullWidth
                                options={produtos}
                                value={produto}
                                onChange={(_, novoValor) => alterarProduto(indice, novoValor)}
                                getOptionLabel={(option) => option?.nome || ""}
                                renderInput={(params) => <TextField {...params} label="Produto" />}
                            />
                            <IconButton type="button" onClick={() => removerProduto(indice)}><RemoveIcon/></IconButton>
                        </div>
                    ))}
                </DialogContent>
                <DialogActions>
                </DialogActions>
            </Dialog>
        </>
    );
}