import {ADD_TICKET,DELETE_TICKET,CLEAR_CART,ADD_QUICK_BUY_TICKET,DELETE_QUICK_BUY_TICKET} from '@constants/TicketCart.js'

let count=1
export  const dispatchAdd=(ticket,userName='',cellPhone='',identity='',playDate='')=>{
    return (dispatch)=>{
        let index=`${new Date().getTime()}_${count++}`
        let item=Object.assign({},{ Name:ticket.Name,
          UserName:userName??null,
          Identity: identity ?? null,
          PlayDate: playDate ?? null,
          CellPhone: cellPhone ?? null,
          Index: index
        }, ticket)
        dispatch({type:ADD_TICKET,payload:item})
    }
}
export  const dispatchDel=(index)=>{
    return (dispatch)=>{
        dispatch({type:DELETE_TICKET,payload:index})
    }
}
export  const dispatchClear=()=>{
    return (dispatch)=>{
        dispatch({type:CLEAR_CART,payload:null})
    }
}
export const dispatchQuickBuy=(item)=>{
    return (dispatch)=>{
        dispatch({type:ADD_QUICK_BUY_TICKET,payload:item})
    }
}
export const dispatchQuickBuyClear=()=>{
    return (dispatch)=>{
        dispatch({type:DELETE_QUICK_BUY_TICKET,payload:null})
    }
}