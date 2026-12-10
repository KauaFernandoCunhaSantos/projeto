import { Button, Stack } from "@mui/material";
import { Link } from "react-router";

export default function Home(props){
    return<>
    
    {props.usuario&&<><Stack direction={"row"} sx={{justifyContent:"center", marginTop:"20px"}}>
        <Button color="info" variant="contained" size="large" component={Link} to={"/Clientes"} sx={{marginLeft:"30px"}}>Gestão de Clientes</Button>
        <Button color="info" variant="contained" size="large" component={Link} to={"/Produtos"} sx={{marginLeft:"30px"}}>Gestão de Produtos</Button>
        <Button color="info" variant="contained" size="large" component={Link} to={"/Vendas"} sx={{marginLeft:"30px"}}>Gestão de Vendas</Button>
                        
    </Stack>
    </>}
    </>
}