import {
  Camera,
  CameraDirection,
  CameraResultType,
  CameraSource,
} from "@capacitor/camera";

globalThis.ItemCamera = {
  takePicture: () =>
    Camera.getPhoto({
      source: CameraSource.Camera,
      direction: CameraDirection.Rear,
      resultType: CameraResultType.DataUrl,
      quality: 80,
      width: 1280,
      height: 1280,
    }),
};
