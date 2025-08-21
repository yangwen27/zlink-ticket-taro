import {request} from '@utils/request'

// eslint-disable-next-line import/prefer-default-export
export function createAction(options){
    let {url,req,method,type}=options
    return (dispatch)=>{
        return request(url,req,method).then(rsp=>{
            if(rsp.Code==0){
                dispatch({type,payload:rsp.Data})
            }
            return rsp
        })
    }
}