import { dispatchAdd, dispatchClear, dispatchDel, dispatchQuickBuy } from '@actions/TicketCart'
import DateTimePicker from '@components/datetimepicker'
import {
  Block,
  Button,
  Form, Input, Radio, RadioGroup, ScrollView, Text,
  View
} from '@tarojs/components'
import Taro from '@tarojs/taro'
import PropTypes from 'prop-types'
import React, { Component } from 'react'
import { connect } from 'react-redux'
import './ticketitem.scss'
import ImgUpload from '@components/ImgUpload'
@connect((state) => state.TicketCart, {
  dispatchAdd,
  dispatchDel,
  dispatchClear,
  dispatchQuickBuy
})
class TicketAction extends Component {
  constructor(props) {
    super(props)
    this.state = {
      showForm: false,
      isQuickBuy: false,
      selectDate: '',
      FaceId: [],
      buyCount: 1 // 初始化购买数量为1
    }
  }
  componentDidMount() {}
  static options = {
    addGlobalClass: true
  }
   decreaseCount = () => {
      this.setState((prevState) => ({
        buyCount: Math.max(1, prevState.buyCount - 1) // 确保数量不小于1
      }))
    }
  
  increaseCount = () => {
      let { item } = this.props
      let { buyCount } = this.state
      if ( item.Stock!=-1 && (buyCount+1) >item.Stock ){
        Taro.showToast({ title: '库存没有那么多啦', icon: 'error' })
        return
      }
      this.setState({buyCount: buyCount + 1})
    }
  dateChange = (e) => {
    console.log('dateChange :>> ', e)
    this.setState({ selectDate: e.current })
  }
  showBuyDialog = (isQuickBuy) => {
    console.log('isQuickBuy :>> ', isQuickBuy)

    let { item } = this.props
    if (
      item.IdentityNoRequired ||
      item.CellPhoneRequired ||
      item.UserNameRequired ||
      item.CheckPlayDate ||
      item.FaceTicket ||
      (item.Booking && item.Booking.length > 0)
    ) {
      if (item.Booking && item.Booking.length > 0) {
      }
      this.setState({
        showForm: true,
        isQuickBuy: isQuickBuy,
        curBookInfo: item.Booking && item.Booking.length > 0 ? item.Booking[0] : ''
      })
      //如果有必填项 弹出
    } else {
      if (isQuickBuy) {
        //立即购买
        this.props.dispatchQuickBuy(
          Object.assign(item, {
            userName: null,
            cellPhone: null,
            identity: null,
            playDate: null
          })
        )
        // Taro.redirectTo({ url: '/pages/ticket/quickbuy?id=' })
        Taro.navigateTo({
          url: '/pages/ticket/quickbuy'
        })
      } else {
        //加入购物车
        this.props.dispatchAdd(item)
        Taro.showToast({ title: '加入购物车成功' })
      }
    }
  }
  hideForm = (e) => {
    e.stopPropagation()
    this.setState({ showForm: false, isQuickBuy: false })
  }
  setBookingInfo = (val) => {
    console.log('curBookInfo :>> ', val)
    this.setState({ curBookInfo: val })
  }
  doAdd = (e) => {
    console.log('this.state :>> ', this.state)
    let val = e.detail.value
    for (let k in val) {
      if (val[k] == '') {
        console.log('val :>> ', val)
        if (k == 'BookingId' || k == 'BookingValue') {
          Taro.showToast({ title: '请填写预约信息', icon: 'error' })
        } else {
          Taro.showToast({ title: '请填写完整的购买信息', icon: 'error' })
        }
        return
      }
      if (k == 'playDate') {
        let playDate = new Date(val[k])
        let now = new Date()
        let now2 = new Date(`${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`)
        if (playDate < now2) {
          Taro.showToast({ title: '选择的游玩日期无效', icon: 'error' })
          return
        }
      }
    }
    let item = this.props.item
    var addItem = Object.assign(item, val)
    console.log('e :>> ', addItem)
    if (this.state.isQuickBuy) {
      this.props.dispatchQuickBuy({ ...addItem, IsQuickBuy: true, Booking: null })
      Taro.navigateTo({
        url: '/pages/ticket/quickbuy'
      })
    } else {
      this.props.dispatchAdd({ ...addItem, IsQuickBuy: false, Booking: null })
      Taro.showToast({ title: '加入购物车成功' })
      this.setState({ showForm: false })
    }
  }
  uploadFace = (imgs, del) => {
    console.log('uploadFace :>> ', imgs)
    this.setState({ FaceId: imgs })
  }
  render() {
    let { item, addCartClass, buyClass } = this.props
    let { showForm, isQuickBuy, selectDate, curBookInfo, FaceId, buyCount } = this.state
    if (!item) {
      return <View></View>
    }
    return (
      <Block>
        <Button onClick={this.showBuyDialog.bind(this, false)} className={`${addCartClass}`}>
          加购物车
        </Button>
        <Button onClick={this.showBuyDialog.bind(this, true)} className={`${buyClass}`}>
          立即订购
        </Button>
        {showForm && (
          <View className='cu-modal bottom-modal show' onClick={this.hideForm}>
            <Form
              className='cu-dialog text-left'
              onClick={(e) => e.stopPropagation()}
              onSubmit={this.doAdd}
            >
              <View className='cu-bar bt-gray justify-end solid-bottom'>
                <View className='content'>请填写购票信息</View>
                <View className='action' onClick={this.hideForm}>
                  <Text className='cuIcon-close text-red'></Text>
                </View>
              </View>
              {item && (
                <View className='padding-tb'>
                  {item.Booking && item.Booking.length > 0 && (
                    <Block>
                      <View className='cu-form-group'>
                        <View className='title booking-title'>
                          <Text className='text-red'>*</Text>预约日期
                        </View>
                        <ScrollView className='booking-date nav' scrollLeft='0' scrollX>
                          <RadioGroup name='BookingId'>
                            {item.Booking.map((x) => (
                              <Radio
                                className='radio'
                                key={x.Date}
                                value={x.ID}
                                onClick={this.setBookingInfo.bind(this, x)}
                              >
                                {x.Date.substr(5, 5)}
                              </Radio>
                            ))}
                          </RadioGroup>
                        </ScrollView>
                      </View>
                      {curBookInfo && (
                        <View className='cu-form-group'>
                          <View className='title booking-title'>
                            <Text className='text-red'>*</Text>预约时段
                          </View>
                          <Input className='hide' name='BookingDate' value={curBookInfo.Date} />
                          <ScrollView className='booking-date nav' scrollLeft='0' scrollX>
                            <RadioGroup name='BookingValue'>
                              <Radio className='radio' value={curBookInfo.Text1}>
                                {curBookInfo.Text1}({curBookInfo.Value1})
                              </Radio>
                              <Radio className='radio' value={curBookInfo.Text2}>
                                {curBookInfo.Text2}({curBookInfo.Value2})
                              </Radio>
                            </RadioGroup>
                          </ScrollView>
                        </View>
                      )}
                    </Block>
                  )}
                  {item.IdentityNoRequired && (
                    <View className='cu-form-group'>
                      <View className='title'>
                        <Text className='text-red'>*</Text>身份证号
                      </View>
                      <Input name='identity' placeholder='请输入身份证号码' />
                    </View>
                  )}
                  {item.CellPhoneRequired && (
                    <View className='cu-form-group'>
                      <View className='title'>
                        <Text className='text-red'>*</Text>手机号码
                      </View>
                      <Input name='cellPhone' placeholder='请输入手机号码' />
                    </View>
                  )}
                  {item.UserNameRequired && (
                    <View className='cu-form-group'>
                      <View className='title'>
                        <Text className='text-red'>*</Text>姓名
                      </View>
                      <Input name='userName' placeholder='请输入姓名' />
                    </View>
                  )}
                  {item.CheckPlayDate && (
                    <View className='cu-form-group'>
                      <View className='title'>
                        <Text className='text-red'>*</Text>游玩日期
                      </View>
                      <Input className='hide' name='playDate' value={selectDate} />
                      <DateTimePicker initValue={selectDate} onOk={this.dateChange} />
                    </View>
                  )}
                  {item.FaceTicket && (
                    <View className='cu-form-group'>
                      <Input className='hide' name='FaceId' value={FaceId[0]} />
                      <ImgUpload
                        title='人脸票，请上传人脸照片,只允许上传一次，请选择好人脸照片和再提交'
                        images={FaceId}
                        onChange={this.uploadFace}
                      />
                    </View>
                  )}
                  <View className='cu-form-group'>
                    <View className='title'>
                      <Text className='text-red'>*</Text>数量
                    </View>
                    <View className='flex align-center'>
                      <Button className='cu-tag round line-orange text-xxl ' onClick={this.decreaseCount}>
                        <Text className=' cuIcon-triangledownfill  text-xxl '></Text>
                      </Button>
                      <Input value={buyCount} name='BuyCount' className='margin-lr text-center' type='number' min='1' placeholder='请输入数量' />
                      <Button className='cu-tag round line-blue text-xxl ' onClick={this.increaseCount}>
                        <Text className='cuIcon-triangleupfill  text-xxl '></Text>
                      </Button>
                    </View>
                  </View>
                </View>
              )}
              <View className='cmd-btn flex '>
                <Button
                  onClick={this.hideForm}
                  formType='reset'
                  className='cu-btn flex-sub padding-xl bg-orange'
                >
                  取消
                </Button>
                <Button formType='submit' className='cu-btn flex-sub padding-xl  bg-cyan'>
                  {isQuickBuy ? '立即购买' : '加入购物车'}
                </Button>
              </View>
            </Form>
          </View>
        )}
      </Block>
    )
  }
}
TicketAction.propTypes = {
  item: PropTypes.object.isRequired,
}
export default TicketAction;