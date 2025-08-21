import Taro, { getLaunchOptionsSync } from '@tarojs/taro'
import { loginUrl, wxLoginUrl, uploadUrl, wsUrl, createAuthUrl } from '@utils/apis'

function updateWxToken (token) {
   Taro.setStorageSync('wxtoken',token)
}
const updateToken = function (data = {}) {
  if (data) {
    Taro.setStorageSync('token', data)
  } else {
    Taro.removeStorageSync('token')
  }
}
const getToken = function () {
  try {
    let value = Taro.getStorageSync('token')
    if (value && value.token_type && value.access_token) {
      return value.token_type + ' ' + value.access_token
    }
  } catch (e) {
  }
  return ''
}
const getRefreshToken = function () {
  try {
    let value = Taro.getStorageSync('token')
    if (value) {
      return value.refresh_token
    }
  } catch (e) {
  }
  return ''
}

const refreshToken = function () {
  let token = getRefreshToken()
  console.log('token :>> ', token);
  // return request(refreshTokenUrl+token)
}
const upload = function (filePath, fileName) {
  return getWxtokenSync(uploadUrl).then(wxToken=>{
    const token = getToken()
    const header = {
      'wxtoken': wxToken,
      'platform': process.env.TARO_ENV,
      'fromuser': Taro.getStorageSync('fromuser')
    }
    if (token) {
      header['authorization'] = token
    }
    return Taro.uploadFile({
      url: uploadUrl,
      filePath: filePath,
      name: fileName,
      fileName: fileName,
      header: header
    }).then(res => {
      return JSON.parse(res.data)
    }).catch(err => {
      console.log('upload err :>> ', err)
      return { Code: -1, Msg: '网络请求失败' }
    })
  })
  
}
const wssClient=function( path=''){
  return getWxtokenSync(wsUrl).then(wxtoken=>{
    const token = getToken()
    let header = {
      'wxtoken': wxtoken,
      'platform': process.env.TARO_ENV,
      'content-type': 'application/json'
    }
    if (token) {
      header['authorization'] = token
    }
    return Taro.connectSocket({
      url: wsUrl + path + '?access_token=' + getToken().replace('Bearer ', ''),
      header: header,
    })
  })
}
let wxing = false;
const getWxtokenSync = async function (url) {
  let wx = Taro.getStorageSync('wxtoken')
  if(wx){
    return wx;
  }
  if (url.startsWith(wxLoginUrl)) {
    return '';
  }
  if(!wxing){
    wxing=true
    console.log('Taro.loign :>> ',url);
    let res = await Taro.login();
    if (res.code) {
      const token = getToken()
      const header = {
        'platform': process.env.TARO_ENV,
        'fromuser': Taro.getStorageSync('fromuser')
      }
      if (token) {
        header['authorization'] = token
      }
      let rsp = await Taro.request({
        url: wxLoginUrl + res.code,
        data: {},
        method: 'GET',
        header: header,
      })
      wxing=false
      console.log('getWxtokenSync rsp :>> ', rsp.data);
      if (rsp.data.Code == 0) {
        console.log('getWxtokenSync rsp data:>> ', rsp.data);
        updateWxToken(rsp.data.Msg)
        updateToken(rsp.data.Data)
        return rsp.data.Msg
      }
      return ''
    }
  }
  console.log('等待时间 :>>开始 ',new Date().getTime());
  await new Promise((resolve)=>{
    setTimeout(() => {
      resolve('等待时间')
    }, 1000);
  }).then((val)=>{
    console.log('setTimeout :>> ', val);
  })
  return await getWxtokenSync(url)
}
const request = async function (url, data = {}, method = 'POST', redirect = false) {

  let wxToken=await getWxtokenSync(url)
  if (process.env.TARO_ENV == 'h5') {
    if (wxToken == '' && url.indexOf(createAuthUrl) == -1 && url.indexOf(wxLoginUrl) == -1) {
      setTimeout(() => {
        let router = Taro.getCurrentInstance().router
        let params = []
        // eslint-disable-next-line no-unused-vars
        for (let skey in router.params) {
          if (skey != 'stamp' && skey != '$taroTimestamp') params.push(`${skey}=${router.params[skey]}`)
        }
        let temp = router.path.split('?')[0]
        let path = `${temp}?${params.join('&')}`
        Taro.redirectTo({ url: `/pages/mpredirect?url=${path}` })
      }, 500);
      return { Code: 401, Msg: '请先登陆' }
    }
    const token = getToken()
    const header = {
      'wxtoken': wxToken,
      'platform': process.env.TARO_ENV,
      'fromuser': Taro.getStorageSync('fromuser')
    }
    if (token) {
      header['authorization'] = token
    }
    let res = await Taro.request({
      url: url,
      data: data,
      method: method,
      header: header,
    })
    Taro.stopPullDownRefresh()
    if (res.data.Code === 0) {
      if (url.startsWith(loginUrl) || url.startsWith(wxLoginUrl)) {
        if (res.data.Data) {
          updateToken(res.data.Data)
        }
        if (url.startsWith(wxLoginUrl)) {
          updateWxToken(res.data.Msg)
        }
      }
    }
    if (res.statusCode == 401 || res.statusCode == 403 || res.data.Code === 403 || res.data.Code === 401) {
      if (redirect) {
        Taro.showModal({
          title: res.data.Msg || '无权进行该操作',
          content: '该操作需要授权方可使用\n 点击确定去登录',
          success: (r) => {
            if (r.confirm) {
              Taro.navigateTo({ url: '/pages/login' })
            } else {
              Taro.navigateBack({
                delta: 1,
                fail: () => {
                  Taro.navigateTo({ url: '/pages/index/index', fail: () => { Taro.switchTab({ url: '/pages/index/index' }) } })
                }
              })
            }
          }
        })
      } else {
        return { Code: 403, Msg: '请登录' }
      }
    }
    if (res.data.Msg == '不是有效的会话') {
      res.data.Msg = '请重试'
      updateWxToken('')
    }
    return res.data
  }
  else {
    if (process.env.TARO_ENV != 'swan') {
      let params = getLaunchOptionsSync().query
      if (params && params.distribution) {
        data.DistributionCode = params.distribution
        console.log('params :>> ', params);
      }
    }
    const token = getToken()
    const header = {
      'wxtoken': wxToken,
      'platform': process.env.TARO_ENV,
      'fromuser': Taro.getStorageSync('fromuser')
    }
    if (method === 'POST') {
      header['content-type'] = 'application/json'
    }
    if (token) {
      header['authorization'] = token
    }
    let res=await Taro.request({
      url: url,
      data: data,
      method: method,
      header: header,
    })
    Taro.stopPullDownRefresh()
    if (res.data.Code === 0) {
      if (url.startsWith(loginUrl) || url.startsWith(wxLoginUrl)) {
        if (res.data.Data) {
          updateToken(res.data.Data)
        }
        if (url.startsWith(wxLoginUrl)) {
          updateWxToken(res.data.Msg)
        }
      }
    }
    if ((res.statusCode == 401 || res.statusCode == 403 || res.data.Code === 403 || res.data.Code === 401)) {
      if (redirect) {
        Taro.showModal({
          title: res.data.Msg || '无权进行该操作',
          content: '该操作需要授权方可使用\n 点击确定去登录',
          success: (r) => {
            if (r.confirm) {
              Taro.navigateTo({ url: '/pages/login' })
            } else {
              Taro.navigateBack({
                delta: 1,
                fail: () => {
                  Taro.navigateTo({ url: '/pages/index/index', fail: () => { Taro.switchTab({ url: '/pages/index/index' }) } })
                }
              })
            }
          }
        })
      } else {
        return { Code: 403, Msg: '请登录' }
      }

    }
    if (res.data.Msg == '不是有效的会话') {
      res.data.Msg = '请重试'
      updateWxToken('')
    }
    return res.data
  }
}

export {
  request,
  getToken,
  refreshToken,
  upload,
  updateToken,
  wssClient
}