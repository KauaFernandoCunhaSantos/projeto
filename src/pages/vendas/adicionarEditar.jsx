import { Autocomplete, Button, createFilterOptions, Dialog, DialogActions, DialogContent, DialogTitle, IconButton, TextField, Typography } from "@mui/material";
import api from "../../services/api";
import { useEffect, useState } from "react";
import RemoveIcon from '@mui/icons-material/Remove';

export default function AdicionarEditar(props) {
    const [clientes, setClientes] = useState([])
    const [produtos, setProdutos] = useState([])

    const [clienteControlado, setClienteControlado] = useState(null)
    const [dataControlada, setDataControlada] = useState(props.venda?.data ? props.venda.data.slice(0, 10) : "")
    const [itensControlados, setItensControlados] = useState([])

    const total = itensControlados.reduce(
        (acc, i) => acc + (i.produto ? Number(i.produto.valor) * i.quantidade : 0), 0)

    function getEstoqueDisponivel(produto) {
        if (!produto) return 0
        const estoqueAtual = Number(produto.estoque) || 0
        const itemOriginal = props.venda?.produtos?.find(item => item.idProduto == produto.id)
        const qtdJaReservadaNaVenda = Number(itemOriginal?.quantidade) || 0
        return estoqueAtual + qtdJaReservadaNaVenda
    }

    function limite(novaQtd, produto) {
        const estoqueMax = produto ? getEstoqueDisponivel(produto) : 1
        if (estoqueMax <= 0) return 0

        const numero = Number(novaQtd)
        if (Number.isNaN(numero) || numero < 1) return 1
        if (numero > estoqueMax) return estoqueMax
        return Math.floor(numero)
    }

    useEffect(() => {
        async function buscarBanco() {
            try {
                let resClientes = await api.get(`/clientes/`)
                let resProdutos = await api.get(`/produtos/`)
                let listaClientes = resClientes.data
                let listaProdutos = resProdutos.data

                setClientes(listaClientes)
                setProdutos(listaProdutos)

                if (props.venda) {
                    let clienteEncontrado = listaClientes.find(c => c.id == props.venda.idCliente) || null
                    setClienteControlado(clienteEncontrado)
                    setDataControlada(props.venda.data ? props.venda.data.slice(0, 10) : "")

                    let itensCarregados = (props.venda.produtos || []).map(item => {
                        let produtoEncontrado = listaProdutos.find(p => p.id == item.idProduto) || null
                        const maxPermitido = produtoEncontrado ? getEstoqueDisponivel(produtoEncontrado) : 1
                        const qtdInicial = item.quantidade || 1
                        return {
                            produto: produtoEncontrado,
                            quantidade: limite(Math.min(qtdInicial, maxPermitido), produtoEncontrado)
                        }
                    })
                    setItensControlados(itensCarregados)
                } else {
                    setClienteControlado(null)
                    setDataControlada("")
                    setItensControlados([{ produto: null, quantidade: 1 }])
                }
            } catch (erro) {
                console.log(erro.name)
            }
        }
        buscarBanco()
    }, [props.venda])

    function adicionarProduto() {
        setItensControlados([...itensControlados, { produto: null, quantidade: 1 }])
    }

    function alterarProduto(indice, novoProduto) {
        let novosItens = [...itensControlados]
        const qtdAtual = novosItens[indice].quantidade
        novosItens[indice] = {
            ...novosItens[indice],
            produto: novoProduto,
            quantidade: limite(qtdAtual, novoProduto)
        };
        setItensControlados(novosItens);
    }

    function alterarQuantidade(indice, novaQuantidade) {
        let novosItens = [...itensControlados];
        const produtoAtual = novosItens[indice].produto
        novosItens[indice] = {
            ...novosItens[indice],
            quantidade: limite(novaQuantidade, produtoAtual)
        };
        setItensControlados(novosItens)
    }

    function removerProduto(indiceExcluir) {
        let novosItens = itensControlados.filter((_, indice) => indice != indiceExcluir)
        setItensControlados(novosItens)
    }

    function enviar() {
        let produtos = itensControlados
            .filter(item => item.produto != null)
            .map(item => ({
                idProduto: item.produto.id,
                quantidade: limite(item.quantidade, item.produto)
            }))
            if (!clienteControlado) { alert("Selecione um cliente"); return }
if (produtos.length === 0) { alert("Inclua ao menos um produto"); return }
if (produtos.some(p => p.quantidade <= 0)) { alert("A quantidade deve ser maior que zero"); return }

        let venda = {
            idCliente: clienteControlado ? clienteControlado.id : "",
            produtos: produtos,
            data: dataControlada ? new Date(dataControlada).toISOString() : new Date().toISOString()
        }

        if (props.venda?.id) {
            venda.id = props.venda.id
        }
        

        props.onEnviar(venda)
    }

    const filtro = createFilterOptions({
                            limit: 5
                        })
    return (
        <Dialog open fullWidth>
            <form action={enviar}>
                <DialogTitle>
                    {props.venda ? `Editar venda ${props.venda.id}` : "Cadastrar nova venda"}
                </DialogTitle>

                <DialogContent>
                    <Autocomplete
                        options={clientes}
                        value={clienteControlado}
                        onChange={(_, novoValor) => setClienteControlado(novoValor)}
                        isOptionEqualToValue={(option, value) => option?.id === value?.id}
                        getOptionLabel={(option) => option?.nome || ""}
                          filterOptions = {filtro}
                        renderInput={(params) => <TextField {...params} label="Cliente" required />}
                    />

                    <br />

                    <TextField
                        label="Data"
                        type="date"
                        fullWidth
                       
                        value={dataControlada}
                        onChange={(evento) => setDataControlada(evento.target.value)}
                    />

                    <br /><br />

                    <span>Produtos: </span>
                    {itensControlados.map((item, indice) => {
                        const estoqueMax = item.produto ? getEstoqueDisponivel(item.produto) : undefined;
                        const semProduto = !item.produto;
                        

                        return (
                            <div key={indice} style={{ display: "flex", alignItems: "center", gap: "8px", marginTop: "8px" }}>
                                <Autocomplete
                                getOptionDisabled={(o) => getEstoqueDisponivel(o) <= 0 || itensControlados.some(i => i.produto?.id === o.id)}
                                    fullWidth
                                    options={produtos}
                                    value={item.produto}
                                    filterOptions = {filtro}
                                    onChange={(_, novoValor) => alterarProduto(indice, novoValor)}
                                    isOptionEqualToValue={(option, value) => option?.id === value?.id}
                                    getOptionLabel={(option) => option?.nome || ""}
                                    renderInput={(params) => <TextField {...params} label="Produto" />}
                                />
                                <TextField
                                    label="Qtd"
                                    type="number"
                                    disabled={semProduto || estoqueMax <= 0}
                                    style={{ width: "100px" }}
                                    value={item.quantidade}
                                    
                                    helperText={item.produto ? `Est.: ${estoqueMax}` : ""}
                                    onChange={(evento) => alterarQuantidade(indice, evento.target.value)}
                                    
                                        min={1}
                                        max={estoqueMax ?? 1}
                                    
                                />
                                <IconButton type="button" onClick={() => removerProduto(indice)}>
                                    <RemoveIcon />
                                </IconButton>
                            </div>
                        );
                    })}

                    <div style={{ marginTop: "8px" }}>
                        <Button type="button" onClick={adicionarProduto}>Adicionar Produto</Button>
                    </div>
                    <Typography fontWeight="bold">
                        Total: {total.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                    </Typography>
                </DialogContent>

                <DialogActions>
                    <Button color="error" type="button" onClick={props.onCancelar}>Cancelar</Button>
                    <Button type="submit" color="info">Enviar</Button>
                </DialogActions>
            </form>
        </Dialog>
    );
}