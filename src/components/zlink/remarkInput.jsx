import { Text, View, Input, ScrollView } from '@tarojs/components'
import React, { Component } from 'react'
import { getCurrentInstance, showToast } from '@tarojs/taro'
export default class RemarkInput extends Component {
  constructor(args) {
    super(args)
    this.state = {
      value: ''
    }
  }
  static options = {
    addGlobalClass: true
  }
  static getDerivedStateFromProps(nextProps, prevState) {
    // 如果不需要更新，返回null
    return nextProps
  }
  render() {
    let { value, name, inputClass, remarks, className } = this.state
    return (
      <View className={`flex flex-direction ${className}`} style={{ overflow: 'hidden' }}>
        <Input
          name={name}
          value={value}
          className={`${inputClass || ''} padding border-bottom`}
          style={{ lineHeight: '40px' }}
          placeholder='请输入备注'
        />
        {remarks && (
          <ScrollView className='padding-bottom-sm' scrollX animation style={{ whiteSpace: 'nowrap' }}>
            {remarks.map((item, index) => (
              <View
                style={{ display: 'inline-block' }}
                className='cu-tag line-cyan round margin-right-sm'
                key={item}
                onClick={() => this.setState({ value: item })}
              >
                {item}
              </View>
            ))}
          </ScrollView>
        )}
      </View>
    )
  }
}
