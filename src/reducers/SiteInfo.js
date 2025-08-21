import {SET_SITE_INFO} from '@constants/SiteInfo.js'

const Initial_state={
    siteInfo:{
        WxAboutUrl:'https://www.zl771.cn',
        WxHelpUrl:'https://www.zl771.cn',
    }
}
export default function SiteInfo(state=Initial_state,action){
    switch(action.type){
        case SET_SITE_INFO:
            return {
                ...state,
                siteInfo:{
                    WxAboutUrl:action.payload.WxAboutUrl||'https://www.zl771.cn',
                    WxHelpUrl:action.payload.WxHelpUrl||'https://www.zl771.cn',
                },
            }
    }
    return state
}