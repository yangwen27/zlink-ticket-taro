
import Taro from '@tarojs/taro'
import config from '@/settings.js'

// const baseUrl = getBaseUrl()
// function getBaseUrl () {
//   return config.SerUrl

// }
const baseUrl = config.SerUrl
export const serverUrl=baseUrl
export const pageConfUrl = baseUrl +'/api/common/PageConfig'
export const wsUrl = config.WssBaseUrl+'/ws';
export const siteInfoUrl = baseUrl + '/api/common/wxinfo'


//公众号
export const createAuthUrl = baseUrl + '/api/common/CreateMpAuthUrl'
export const wxjsapiUrl = baseUrl + '/api/common/JsApi/?url='
//会员基本信息
export const userInfoUrl = baseUrl + '/member/api/info'//用戶信息
export const updatePwdUrl = baseUrl + '/member/api/SetPwd'//设置密码
export const updateAvatarUrl = baseUrl + '/member/api/UpdateAvatar?photo='//修改头像
export const updateOauthBindUrl = baseUrl + '/member/api/OauthBind'//微信绑定
export const updateMemberUrl = baseUrl + '/member/api/Update'
export const myUserUrl = baseUrl + '/member/api/myUsers'//我的下线
export const bindMpUrl = baseUrl + '/member/api/bindmp?id='//绑定公众号


export const loginUrl = baseUrl + '/member/api/login/login'// 登录
export const wxUnbindUrl = baseUrl + '/member/api/login/WxUnbind'//微信登录，获取微信token
export const DecryptUrl = baseUrl + '/member/api/wx/DecryptWx'//解密数据
export const wxLoginUrl = baseUrl + '/member/api/login/WxLogin?id='// 微信授权登录
export const wxRegisterUrl = baseUrl + '/member/api/login/WxRegister'// 微信授权登录

export const uploadUrl = baseUrl + '/member/api/Upload'

export const MapCDN_PATH = 'https://3gimg.qq.com/lightmap/xcx/demoCenter/images'

export const fileUrl = baseUrl + '/api/common/getfile?id='
export const imgUrl = baseUrl + '/api/common/getfile?width=640&id='



export const contentListUrl = baseUrl + '/content/api/index'
export const contentInfoUrl = baseUrl + '/content/api/Info?id='
export const contentCatUrl = baseUrl + '/content/api/SubCat?id='
export const contentLikeToggleUrl = baseUrl + '/content/api/LikeToggle?id='
export const contentCommentsUrl = baseUrl + '/content/api/Comments'
export const contentAddCommentsUrl = baseUrl + '/content/api/AddComment'

export const createQrCode = baseUrl + '/api/common/CreateQrCode?platform=' + process.env.TARO_ENV +'&path=' //生成页面小程序码

//票相关
export const ticketListUrl = baseUrl + '/ticket/api/wxticket/index'
export const ticketCreateOrderUrl = baseUrl + '/ticket/api/wxticket/CreateOrder'
export const ticketInfoUrl = baseUrl + '/ticket/api/wxticket/info?id='
export const ticketBindUrl = baseUrl + '/ticket/api/wxticket/BindTicket?id='
export const ticketBookingUrl = baseUrl + '/booking/api/add'
//订单
export const ticketOrderListUrl = baseUrl + '/ticket/api/wxticket/OrderList'
export const ticketOrderInfoUrl = baseUrl + '/ticket/api/wxticket/OrderInfo?id='
export const ticketOrderPayUrl = baseUrl + '/ticket/api/wxticket/OrderDoPay'
export const ticketOrderRefoundUrl = baseUrl + '/ticket/api/wxticket/OrderRefount?id='
//积分礼品
export const integralLogsUrl = baseUrl + '/salepromition/api/integral/index'
export const giftExchangeUrl = baseUrl + '/salepromition/api/integral/GiftExchange?id='
export const giftListUrl = baseUrl + '/salepromition/api/integral/GiftList'
export const giftLogUrl = baseUrl + '/salepromition/api/integral/GiftLog'
export const checkInUrl = baseUrl + '/salepromition/api/integral/CheckIn'
//佣金提现
export const commissionLogUrl = baseUrl + '/salepromition/api/commission/Index'
export const withdrawLogUrl = baseUrl + '/salepromition/api/commission/WithdrawLog'
export const withdrawUrl = baseUrl + '/salepromition/api/commission/WithDraw?amount='

//失物招领
export const lafUrl = baseUrl + '/laf/api/index'
//导览
export const guideListUrl = baseUrl + '/guide/api/index'
export const guideInfoUrl = baseUrl + '/guide/api/info/'

//会员钱包
export const chargeRuleUrl = baseUrl +'/api/member/ChargeRule'
export const deallogsUrl = baseUrl + '/api/member/DealLogs'
export const chargeUrl = baseUrl + '/api/member/Charge/'


//商城

export const gategoriesUrl = baseUrl + '/shoppay/api/wx/Categories'
export const productsUrl = baseUrl + '/shoppay/api/wx/Products'
export const productInfoUrl = baseUrl + '/shoppay/api/wx/ProductInfo?id='
export const createOrderUrl = baseUrl + '/shoppay/api/wx/CreateOrder'

export const ordersUrl = baseUrl + '/shoppay/api/wx/Orders'
export const orderPayUrl = baseUrl + '/shoppay/api/wx/OrderPay'
export const orderInfoUrl = baseUrl + '/shoppay/api/wx/OrderInfo?id='
export const orderCompleteUrl = baseUrl + '/shoppay/api/wx/OrderComplete?id='



