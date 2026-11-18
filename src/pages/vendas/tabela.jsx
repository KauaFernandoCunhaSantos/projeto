import { Table, TableBody, TableCell, TableHead, TableRow } from "@mui/material";

export default function Tabela(props){
    return<>
        <Table>
            <TableHead>
                <TableRow>
                    <TableCell>Id</TableCell>
                    <TableCell>Cliente</TableCell>
                    <TableCell>+</TableCell>
                </TableRow>
            </TableHead>
            <TableBody>
                {props.vendas.map((venda)=><TableRow>
                    <TableCell>{venda.id}</TableCell>
                    <TableCell>{venda.idCliente}</TableCell>
                    <TableCell>nada</TableCell>
                </TableRow>)}
            </TableBody>
        </Table>
    </>
}