import CustomBar from '@components/CustomBar'
import { Block, Button, OfficialAccount, View } from '@tarojs/components'
import Taro, { getCurrentInstance } from '@tarojs/taro'
import React, { Component } from 'react'
import { bindMpUrl } from '@utils/apis'
import { request } from '@utils/request'

export default class BindMp extends Component {
  doBind = (e) => {
    e.stopPropagation()
    let router = getCurrentInstance().router
    let id = router.params.id || '1'
    if (id.length > 16) {
      Taro.showLoading({ title: '正在提交' })
      request(bindMpUrl + id).then((rsp) => {
        Taro.hideLoading()
        console.log('rsp :>> ', rsp)
        if (rsp.Code == 0) {
          Taro.showToast({ title: '操作成功' })
          setTimeout(() => {
            Taro.navigateBack({
              delta: 1,
              fail: (err) => {
                console.log('err :>> ', err)
                Taro.switchTab({ url: '/pages/index/index' })
              }
            })
          }, 1500)
        } else {
          Taro.showToast({ title: rsp.Msg || '网络异常', icon: 'none' })
        }
      })
    } else {
      Taro.showModal({
        title: '出错了',
        content: '请先关注公众号，然后按指引操作'
      })
    }
  }
  render() {
    let router = getCurrentInstance().router
    let id = router.params.id || '1'
    return (
      <Block>
        <CustomBar showHome title='绑定公众号' />
        <View className='margin'></View>
        {id.length < 16 && (
          <View className='padding-lr text-bold text-xl'>请先关注公众号，然后按指引操作</View>
        )}
        {process.env.TARO_ENV == 'weapp' && <OfficialAccount></OfficialAccount>}
        <View className='padding margin text-bold'>
          {' '}
          将帐号关联到公众号后，当有账户有变动或者订单有变化时，我们将通过公众号给您发送提醒信息
        </View>
        <View className='flex flex-drection '>
          {/* <Navigator hoverClass='none' url='pages/index/index'><Button  className='cu-btn flex-sub margin line-orange'>先不绑定</Button></Navigator> */}
          <Button onClick={this.doBind} className='cu-btn flex-sub bg-cyan margin'>
            确认绑定
          </Button>
        </View>
      </Block>
    )
  }
}
