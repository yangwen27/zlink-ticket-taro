import { Text, View } from '@tarojs/components'
import React, { Component } from 'react'
import PropTypes from 'prop-types'
import { QRCode } from 'taro-code'


class TicketQr extends Component {
  constructor(props) {
    super(props)
    this.state = {
    }
  }
  componentDidMount() {
    // this.drawQr()
  }

  static options = {
    addGlobalClass: true
  }

  render() {
    let { item } = this.props
    return (
      <View
        style={{ position: 'relative' }}
        className='margin shadow flex flex-direction align-center justify-center'>
        {this.props.showIntro && (
          <View className='padding-bottom'>
            <View className='text-bold'>{item.TicketName}</View>
            <View>
              <Text>
                {item.Intro}
                {`剩余可用次数:${item.TotalCount - item.UsedCount}`}
              </Text>
            </View>
          </View>
        )}
        <QRCode
          text={this.props.item.SerialNo}
          size={200}
          scale={4}
          errorCorrectLevel='M'
          typeNumber={2}></QRCode>
        <View className='text-cyan'>请出示此二维码</View>
      </View>
    )
  }
}
TicketQr.propTypes = {
  item: PropTypes.object.isRequired
}
TicketQr.defaultProps = {
  item: {},
  showIntro: true
}
export default TicketQr
