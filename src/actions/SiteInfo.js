import {SET_SITE_INFO} from '@constants/SiteInfo.js'
import {siteInfoUrl} from '@utils/apis'
import { createAction } from '@utils/redux'

// eslint-disable-next-line import/prefer-default-export
export  const dispatchSiteInfo=()=>createAction({url:siteInfoUrl,req:{},method:'GET',type:SET_SITE_INFO})
