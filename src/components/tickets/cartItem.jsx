import { dispatchDel } from '@actions/TicketCart'
import { Button, Text, View } from '@tarojs/components'
import { connect } from 'react-redux'
import Taro from '@tarojs/taro'
import React, { Component } from 'react'
import PropTypes from 'prop-types'

@connect((state) => state.TicketCart, { dispatchDel })
class CartItem extends Component {
  stopPropagation(e) {
    e.stopPropagation()
  }
  static options = {
    addGlobalClass: true
  }
  deleteItem = (e) => {
    e.stopPropagation()
    if (this.props.item.Index) {
      this.props.dispatchDel(this.props.item.Index)
    }
  }
  render() {
    let { item, canDel, animationDelay, animation } = this.props
    console.log('item :>> ', item)
    return (
      <View style={{ animationDelay: `${animationDelay * 0.1}s` }} className={animation}>
        <View style={{ position: 'relative' }} className='cu-card'>
          <View className='cu-item padding-lr'>
            <View className='title padding-tb text-xl text-bold'>{item.Name}</View>
            <View>{item.Desc}</View>
            <View className='flex padding-tb'>
              <View className='cu-tag bg-red round'>无需换票</View>
              <View className='cu-tag bg-orange round'>电子票</View>
            </View>
            {item.Identity && (
              <View className='flex padding-top'>
                身份证:<Text>{item.Identity}</Text>
              </View>
            )}
            {item.UserName && (
              <View className='flex padding-top'>
                姓名:<Text>{item.UserName}</Text>
              </View>
            )}
            {item.CellPhone && (
              <View className='flex padding-top'>
                电话:<Text>{item.CellPhone}</Text>
              </View>
            )}
            {item.PlayDate && (
              <View className='flex padding-top'>
                游玩日期:<Text>{item.PlayDate}</Text>
              </View>
            )}
            {item.BookingDate && (
              <View className='flex padding-top'>
                预约信息:<Text>{item.BookingDate.substring(0,10)} {item.BookingValue}</Text>
              </View>
            )}
            <View className='margin-top-sm solid-top cu-bar paddint-tb flex align-center'>
              <View className='flex-sub'>
                售价:
                <Text style={{ textDecoration: 'line-through' }} className='price '>
                  {item.PriceOrigin}
                </Text>
                <Text className='price text-red text-xl text-bold'>{item.Price}</Text>
              </View>
              {canDel && (
                <View>
                  <Button className='bg-orange cu-btn' onClick={this.deleteItem}>
                    移除
                  </Button>
                </View>
              )}
            </View>
          </View>
        </View>
      </View>
    )
  }
}
CartItem.propTypes = {
  item: PropTypes.object.isRequired
}
CartItem.defaultProps = {
  animation: 'animation-fade',
  animationDelay: 1,
  canDel: false
}
export default CartItem
