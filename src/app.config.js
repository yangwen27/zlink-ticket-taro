import config from './settings.js'

export default {

  pages: [
    'pages/index/main',
    'pages/index/index',
    'pages/index/bindmp',
    'pages/member/index',
    'pages/member/myuser',
    'pages/member/setting',
    'pages/member/commission',
    'pages/member/integral',
    'pages/member/giftlog',
    'pages/member/withdraw',
    'pages/member/withdrawlog',
    'pages/member/wallet',
    'pages/member/deallogs',
    'pages/member/charge',

    'pages/gifts/index',
    'pages/login',
    'pages/mpredirect',
    'pages/content/index',
    'pages/content/list',
    'pages/content/info',
    'pages/ticket/quickbuy',
    'pages/ticket/info',
    'pages/ticket/checkout',
    'pages/webpage',
    'pages/order/list',
    'pages/order/info',
    'pages/order/unpay',
    'pages/laf/index',
    'pages/guide/index',
    'pages/guide/info',
    'pages/eshop/index',
    'pages/eshop/product',
    'pages/eshop/checkout',
    'pages/eshop/orders',
    'pages/eshop/orderDetail'
  ],
  window: {
    backgroundTextStyle: 'light',
    navigationBarBackgroundColor: '#1cbbb4',
    navigationBarTitleText: config.AppName,
    navigationBarTextStyle: 'white',
    navigationStyle: process.env.TARO_ENV != 'tt'?'custom':'default',
    enablePullDownRefresh:process.env.TARO_ENV!='h5' 
  },
  tabBar: {
    color: '#a9b7b7',
    selectedColor: '#11cd6e',
    borderStyle: 'black',
    list: [
      {
        selectedIconPath: './images/gongzuotai.png',
        iconPath: './images/gongzuotai_1.png',
        pagePath: 'pages/index/main',
        text: '首页'
      },
      {
        selectedIconPath: './images/youhui_1.png',
        iconPath: './images/youhui.png',
        pagePath: 'pages/index/index',
        text: '购票'
      },
      // {
      //   selectedIconPath: './images/techan_1.png',
      //   iconPath: './images/techan.png',
      //   pagePath: 'pages/eshop/index',
      //   text: '特产'
      // },
      {
        selectedIconPath: './images/order.png',
        iconPath: './images/order_1.png',
        pagePath: 'pages/content/index',
        text: '攻略'
      },
      {
        selectedIconPath: './images/daolan.png',
        iconPath: './images/daolan_1.png',
        pagePath: 'pages/guide/index',
        text: '导览'
      },
      // {
      //   selectedIconPath: './images/shiwuzhaoling_1.png',
      //   iconPath: './images/shiwuzhaoling.png',
      //   pagePath: 'pages/laf/index',
      //   text: '失物招领'
      // },
      {
        selectedIconPath: './images/wode.png',
        iconPath: './images/wode_1.png',
        pagePath: 'pages/member/index',
        text: '我的'
      }
    ]
  },
  permission: {
    'scope.userLocation': {
      desc: '使用您的位置信息.'
    }
  },
  navigateToMiniProgramAppIdList: ["wx6885acbedba59c14"],
  plugins: {
    "kdPlugin": {
      "version": "1.1.2",
      "provider": "wx6885acbedba59c14"
    }
    //   "live-player-plugin": {
    //     version: "1.2.2", // 注意填写该直播组件最新版本号，微信开发者工具调试时可获取最新版本号（复制时请去掉注释）
    //     provider: "wx2b03c6e691cd7370" // 必须填该直播组件appid，该示例值即为直播组件appid（复制时请去掉注释）
    //   }
  }
}