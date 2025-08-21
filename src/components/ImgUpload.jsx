import { Component } from 'react'
import { View, Image, Text } from '@tarojs/components'
import { chooseImage, previewImage, showToast } from '@tarojs/taro'

import { imgUrl } from '@utils/apis'
import { upload } from '@utils/request'

import './imgUpload.scss'

export default class ImgUpload extends Component {
  static defaultProps = {
    count: 1,
    title: '请上传图片',
    images: [],
    onChange: null /**回调 */
  }
  // constructor(props) {
  //   super(props)
  //   let count = 1
  //   //  console.log('constructor props :>> ', props);
  //   if (props.count) {
  //     if (props.count > 9) count = 9
  //     else if (props.count < 1) count = 1
  //     else count = props.count
  //   }
  //   this.state = {
  //     maxCount: count,
  //     imgs: props.images,
  //     del: []
  //   }
  // }
  // static getDerivedStateFromProps(nextProps, prevState) {
  //   console.log('getDerivedStateFromProps nextProps :>> ', nextProps, prevState)
  //   // 如果不需要更新，返回null

  //   return {
  //     imgs: nextProps.images,
  //     maxCount: nextProps.count
  //   }
  // }
  static options = {
    addGlobalClass: true
  }

  notifyChange(imgs, del) {
    // let { imgs, del } = this.state
    // let arr=[]
    // imgs.forEach(img => {
    //   if (!del.includes(img)) {
    //     arr.push(img)
    //   }
    // });
    //  console.log('发送通知 :>> ', arr)
    if (this.props.onChange) {
      console.log('发送通知 :>> arr ', imgs)
      this.props.onChange(imgs, del)
    }
  }
  doUpload = (tempFilePaths) => {
    Promise.all(tempFilePaths.map((f) => upload(f, `${this.props.title ?? 'file'}.jpg`)))
      .then((rsps) => {
        let temp = rsps.filter(x=>x.Code==0).map((x) => x.Msg)
        let imgs = this.props.images.concat(temp)
        console.log('doUpload imgs :>> ', imgs)
        this.notifyChange(imgs, [])
      })
      .catch((err) => {
        console.log('err :>> ', err)
        showToast({ title: '图片上传失败', icon: 'none' })
      })
  }
  ViewImage = (e) => {
    e.stopPropagation()
    let index = e.currentTarget.dataset.index || 0
    let images = this.props.images.map((img) => imgUrl + img)
    previewImage({
      current: images[index],
      urls: images
    })
  }
  delImg = (img, e) => {
    e.stopPropagation()
    console.log(' delImg img :>> ', img)
    let { images } = this.props
    let image = images.filter((x) => x != img)
    console.log(' delImg image :>> ', image)
    this.notifyChange(image, [img])
    // this.setState({ del: del, imgs: image }, this.notifyChange)
  }
  chooseImg = (e) => {
    //因为选择图片的时候小程序会进入onHide,选择完图片回来以后 会触发onShow，建议把onShow里面的函数放在onLoad或者其他的生命周期里面
    e.stopPropagation()
    let { count, images } = this.props
    chooseImage({
      count: count - images.length, // 默认9
      sizeType: ['original', 'compressed'], // 可以指定是原图还是压缩图，默认二者都有
      sourceType: ['album', 'camera'], // 可以指定来源是相册还是相机，默认二者都有，在H5浏览器端支持使用 `user` 和 `environment`分别指定为前后摄像头
      success: (res) => {
        // 返回选定照片的本地文件路径列表，tempFilePath可以作为img标签的src属性显示图片
        //this.setState({tempFilePaths:res.tempFilePaths},this.doUpload)
        console.log('chooseImage res :>> ', res)
        this.doUpload(res.tempFilePaths)
      }
    })
  }
  render() {
    // let { count, images } = this.state
    // let {images}=this.props
    // if(images && images.length>0&& imgs.length==0){
    //     imgs=images
    // }
    // console.log('this.state :>> ', this.state);
    let { title, isRequired, count, images } = this.props
    console.log('this.props :>>images ', images)

    return (
      <View className='imgupload bg-white'>
        <View className='cu-bar '>
          <View className='action'>
            {isRequired && <Text className=' text-red'>*</Text>}
            <Text className='text-r'>{title}</Text>
          </View>
          {count > 1 && (
            <View className='action'>
              {images.length}/{count}
            </View>
          )}
        </View>
        <View className='img-list padding-sm'>
          {images.map((img) => (
            <View key={img} className='bg-img cu-item'>
              <Image
                onClick={this.ViewImage}
                src={img.toLowerCase().indexOf('http') == 0 ? img : imgUrl + img}
                mode='widthFix'
              ></Image>
              <View className='cu-tag' onClick={this.delImg.bind(this, img)}>
                <Text className='cuIcon-close'></Text>
              </View>
            </View>
          ))}
          {images.length < count && (
            <View className='solids cu-item' onClick={this.chooseImg}>
              <Text className='cuIcon-cameraadd ' style={{ fontSize: '32px' }}></Text>
            </View>
          )}
        </View>
      </View>
    )
  }
}
