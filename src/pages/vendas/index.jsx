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
            let resVenda = await api.get(`/vendas/${id}`)
            let vendaExcluida = resVenda.data

            if (vendaExcluida?.produtos?.length) {
                await Promise.all(vendaExcluida.produtos.map(async (item) => {
                    let resProd = await api.get(`/produtos/${item.idProduto}`)
                    let prod = resProd.data
                    return api.put(`/produtos/${prod.id}`, {
                        ...prod,
                        estoque: Number(prod.estoque) + Number(item.quantidade)
                    })
                }))
            }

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
    try {
        if (venda.id) {
            const vendaAnterior = vendaEditar?.id == venda.id
                ? vendaEditar
                : (await api.get(`/vendas/${venda.id}`)).data

            const mapaAntigos = new Map()
            ;(vendaAnterior?.produtos || []).forEach(item => {
                mapaAntigos.set(item.idProduto, (mapaAntigos.get(item.idProduto) || 0) + Number(item.quantidade))
            })

            const mapaNovos = new Map()
            ;(venda.produtos || []).forEach(item => {
                mapaNovos.set(item.idProduto, (mapaNovos.get(item.idProduto) || 0) + Number(item.quantidade))
            })

            const idsProdutos = new Set([...mapaAntigos.keys(), ...mapaNovos.keys()])
            const produtosAtualizados = []

            for (const idProd of idsProdutos) {
                const resProd = await api.get(`/produtos/${idProd}`)
                const prod = resProd.data
                const qtdAntiga = mapaAntigos.get(idProd) || 0
                const qtdNova = mapaNovos.get(idProd) || 0
                const diferenca = qtdNova - qtdAntiga
                const novoEstoque = Number(prod.estoque) - diferenca

                if (novoEstoque < 0) {
                    throw new Error(`Estoque insuficiente para ${prod.nome}`)
                }

                produtosAtualizados.push({
                    ...prod,
                    estoque: novoEstoque
                })
            }

            await api.put(`/vendas/${venda.id}`, venda)

            await Promise.all(produtosAtualizados.map(prod =>
                api.put(`/produtos/${prod.id}`, prod)
            ))
        } else {
            const atuais = await Promise.all(
                venda.produtos.map(i => api.get(`/produtos/${i.idProduto}`).then(r => r.data))
            )
            atuais.forEach((p, k) => {
                if (Number(p.estoque) < venda.produtos[k].quantidade)
                    throw new Error(`Estoque insuficiente para ${p.nome}`)
            })

            await api.post("/vendas", venda)

            await Promise.all(atuais.map((p, k) =>
                api.put(`/produtos/${p.id}`, {
                    ...p,
                    estoque: Number(p.estoque) - venda.produtos[k].quantidade
                })
            ))
        }
    } catch (erro) {
        alert("não foi possivel enviar dados, " + (erro.message || erro.name))
    } finally {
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