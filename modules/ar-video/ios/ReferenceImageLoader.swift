import ARKit
import UIKit

enum ReferenceImageError: LocalizedError {
  case invalidUri
  case decodeFailed
  case lowQuality(String)

  var errorDescription: String? {
    switch self {
    case .invalidUri:
      return "Invalid image URI"
    case .decodeFailed:
      return "Unable to decode image"
    case .lowQuality(let reason):
      return reason
    }
  }
}

@MainActor
enum ReferenceImageLoader {
  static func load(_ target: ArVideoTarget) async throws -> ARReferenceImage {
    guard let url = URL(string: target.imageUri) else {
      throw ReferenceImageError.invalidUri
    }
    let data = try await fetch(url)
    guard let image = UIImage(data: data)?.cgImage else {
      throw ReferenceImageError.decodeFailed
    }
    let reference = ARReferenceImage(image, orientation: .up, physicalWidth: CGFloat(target.widthMeters))
    reference.name = target.id
    try await validate(reference)
    return reference
  }

  private static func fetch(_ url: URL) async throws -> Data {
    if url.isFileURL {
      return try Data(contentsOf: url)
    }
    let (data, _) = try await URLSession.shared.data(from: url)
    return data
  }

  private static func validate(_ reference: ARReferenceImage) async throws {
    try await withCheckedThrowingContinuation { (continuation: CheckedContinuation<Void, Error>) in
      reference.validate { error in
        if let error {
          continuation.resume(throwing: ReferenceImageError.lowQuality(error.localizedDescription))
        } else {
          continuation.resume()
        }
      }
    }
  }
}
