import { dispatchInfo } from '@actions/MemberInfo'
import CustomBar from '@components/CustomBar'
import Empty from '@components/Empty'
//import GoTop from '@components/GoTop'
// import Loading from '@components/Loading'
import PageFooter from '@components/pageFooter'
import { Block, Button, Form, Input, Navigator, Text, View } from '@tarojs/components'
import { connect } from 'react-redux'
import Taro from '@tarojs/taro'
import React, { Component } from 'react'
import { withdrawUrl } from '@utils/apis'
import { request } from '@utils/request'

@connect(
  (state) => {
    return { info: state.MemberInfo.info, siteInfo: state.SiteInfo.siteInfo }
  },
  { dispatchInfo }
)
export default class Withdraw extends Component {
  componentDidMount() {
    if (!this.props.info) {
      this.props.dispatchInfo()
    }
    Taro.setNavigationBarTitle({ title: '佣金提现' })
  }
  dowithdraw = (e) => {
    console.log('e :>> ', e.detail.value)
    if (e.detail.value.amount > 0) {
      Taro.showLoading({ title: '...' })
      request(withdrawUrl + e.detail.value.amount).then((rsp) => {
       Taro.hideLoading()
        if (rsp.Code == 0) {
          this.props.dispatchInfo()
          Taro.showToast({ title: '提交成功' })
        } else {
          Taro.showToast({ title: rsp.Msg || '网络异常', icon: 'none' })
        }
      }).catch(()=>Taro.hideLoading())
    } else {
      Taro.showToast({ title: '请输入金额', icon: 'none' })
    }
  }
  onPullDownRefresh() {
    this.props.dispatchInfo()
  }
  render() {
    let { info } = this.props
    return (
      <Block>
        <CustomBar isBack showHome title='佣金提现' />
        <View style={{ height: '100px' }}>
          <View className='cu-bar bg-white shadow'>
            <View className='action'>
              最多可提现:<Text className='price text-red'>{info.CommissionAmount}</Text>
            </View>
            <Navigator hoverClass='none' url='/pages/member/withdrawlog' className='action'>
              提现记录
            </Navigator>
          </View>
        </View>
        <View className='padding'>
          {info && info.CommissionAmount <= 0 && (
            <View>
              <View className='text-center padding text-xxl'>没有可提现的佣金</View>
              <Empty title='推荐朋友使用赚佣金吧！' />
            </View>
          )}
          {info && info.CommissionAmount > 0 && (
            <Form onSubmit={this.dowithdraw} className='padding'>
              <View className='text-xxl'>
                您最多可以提现<Text className='price '>{info.CommissionAmount}</Text>
              </View>
              <View>当您提交申请通过审核后，我们的工作人员会联系您给你转账汇款</View>
              <View className='cu-form-group margin-top'>
                <View className='title'>提现金额:</View>
                <Input
                  name='amount'
                  value={info.CommissionAmount}
                  placeholder='请输入您要提醒的金额'
                />
              </View>
              <View className='cu-form-group '>
                <Button formType='reset' className=' cu-btn bg-orange'>
                  重置
                </Button>
                <Button formType='submit' className=' cu-btn bg-cyan'>
                  提交
                </Button>
              </View>
            </Form>
          )}
        </View>
        <PageFooter />
      </Block>
    )
  }
}
